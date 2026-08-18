const axios = require('axios');
const crypto = require('crypto');
const db = require('../config/database');
const { FedaPay, Customer, Transaction, Payout } = require('fedapay');
require('dotenv').config();

/**
 * Configuration des providers de paiement
 */
const PAYMENT_PROVIDERS = {
  FEDAPAY: {
    name: 'FedaPay',
    baseUrl: process.env.FEDAPAY_API_URL || 'https://api.fedapay.com/v1',
    secretKey: process.env.FEDAPAY_SECRET_KEY,
    webhookSecret: process.env.FEDAPAY_WEBHOOK_SECRET,
    currency: 'XOF',
    country: 'TG'
  },

  TMONEY: {
    name: 'Mixx by Yas',
    baseUrl: process.env.TMONEY_API_URL,
    merchantId: process.env.TMONEY_MERCHANT_ID,
    apiKey: process.env.TMONEY_API_KEY,
    secretKey: process.env.TMONEY_SECRET_KEY,
    currency: 'FCFA',
    country: 'TG'
  },
  
  FLOOZ: {
    name: 'MOOV Money',
    baseUrl: process.env.FLOOZ_API_URL,
    merchantId: process.env.FLOOZ_MERCHANT_ID,
    apiKey: process.env.FLOOZ_API_KEY,
    secretKey: process.env.FLOOZ_SECRET_KEY,
    currency: 'FCFA',
    country: 'TG'
  },
  
  ORANGE_MONEY: {
    name: 'Orange Money',
    baseUrl: process.env.ORANGE_MONEY_API_URL,
    clientId: process.env.ORANGE_MONEY_CLIENT_ID,
    clientSecret: process.env.ORANGE_MONEY_CLIENT_SECRET,
    currency: 'FCFA',
    countries: ['TG', 'SN', 'ML', 'BF', 'CI', 'CM', 'MG']
  },
  
  MTN_MONEY: {
    name: 'MTN Mobile Money',
    baseUrl: process.env.MTN_MONEY_API_URL,
    userId: process.env.MTN_MONEY_USER_ID,
    apiKey: process.env.MTN_MONEY_API_KEY,
    currency: 'FCFA',
    countries: ['GH', 'UG', 'RW', 'ZM', 'CI', 'CM', 'BJ']
  }
};

const extractPaymentErrorMessage = (error, fallback = 'Erreur inconnue') => {
  if (!error) return fallback;

  const providerPayload = error?.httpResponse?.data || error?.response?.data;
  if (providerPayload?.message) {
    return providerPayload.message;
  }

  if (typeof error?.message === 'string' && error.message.trim()) {
    return error.message;
  }

  if (typeof providerPayload === 'string' && providerPayload.trim()) {
    return providerPayload;
  }

  return fallback;
};

const fedapayService = {
  isConfigured: () => !!PAYMENT_PROVIDERS.FEDAPAY.secretKey,

  configureSdk: () => {
    FedaPay.setApiKey(PAYMENT_PROVIDERS.FEDAPAY.secretKey);
    FedaPay.setEnvironment(process.env.FEDAPAY_ENVIRONMENT || 'live');
  },

  buildCustomerName: async (paymentData) => {
    const { customerId, customerFirstName, customerLastName, customerEmail, phoneNumber } = paymentData;

    if (customerFirstName || customerLastName || customerEmail) {
      return {
        firstname: customerFirstName || 'Client',
        lastname: customerLastName || 'AfrikMode',
        email: customerEmail || null,
        phone: phoneNumber || null
      };
    }

    if (!customerId) {
      return {
        firstname: 'Client',
        lastname: 'AfrikMode',
        email: null,
        phone: phoneNumber || null
      };
    }

    const user = await db('users')
      .select(['first_name', 'last_name', 'email', 'phone'])
      .where({ id: customerId })
      .first();

    return {
      firstname: user?.first_name || 'Client',
      lastname: user?.last_name || 'AfrikMode',
      email: user?.email || customerEmail || null,
      phone: phoneNumber || user?.phone || null
    };
  },

  getHeaders: () => ({
    'Authorization': `Bearer ${PAYMENT_PROVIDERS.FEDAPAY.secretKey}`,
    'Content-Type': 'application/json'
  }),

  normalizeCurrency: (currency) => {
    if (!currency || currency === 'FCFA') {
      return 'XOF';
    }
    return currency;
  },

  getPaymentUrl: (tokenResponse, transactionResponse) => {
    return tokenResponse?.url ||
      tokenResponse?.token?.url ||
      tokenResponse?.v1?.url ||
      transactionResponse?.payment_url ||
      transactionResponse?.url ||
      null;
  },

  initiatePayment: async (paymentData) => {
    if (!fedapayService.isConfigured()) {
      throw new Error('FedaPay n\'est pas configuré (FEDAPAY_SECRET_KEY manquant)');
    }

    const {
      amount,
      orderId,
      phoneNumber,
      customerEmail,
      customerFirstName,
      customerLastName,
      returnUrl,
      cancelUrl,
      provider,
      paymentMethod,
      description,
      currency
    } = paymentData;
    // callback_url = redirection NAVIGATEUR après paiement (succès, échec ou annulation).
    // Le navigateur du client tourne en local : on le redirige directement vers
    // localhost pour éviter la page d'avertissement ngrok (offre gratuite).
    // La confirmation serveur->serveur passe par le webhook /api/payments/webhook/fedapay
    // (configuré dans le dashboard FedaPay via ngrok), jamais par cette redirection.
    const callbackBase = process.env.PAYMENT_CALLBACK_BASE_URL || process.env.BASE_URL;
    const callbackUrl = `${callbackBase}/api/payments/callback/fedapay`;

    try {
      fedapayService.configureSdk();

      const customerData = await fedapayService.buildCustomerName({
        customerId: paymentData.customerId,
        customerFirstName,
        customerLastName,
        customerEmail,
        phoneNumber
      });

      let fedapayCustomer;
      const normalizedEmail = String(customerData.email || '').trim().toLowerCase();

      if (normalizedEmail) {
        // Le SDK renvoie un objet avec .customers, pas un tableau direct.
        try {
          const existing = await Customer.all();
          const customers = Array.isArray(existing?.customers) ? existing.customers : [];
          fedapayCustomer = customers.find((c) =>
            String(c?.email || '').trim().toLowerCase() === normalizedEmail
          );
        } catch (lookupError) {
          console.warn('Recherche client FedaPay ignorée:', lookupError?.httpResponse?.data || lookupError?.response?.data || lookupError.message);
        }
      }

      if (!fedapayCustomer) {
        try {
          fedapayCustomer = await Customer.create({
            firstname: customerData.firstname,
            lastname: customerData.lastname,
            email: customerData.email || undefined,
            phone: customerData.phone || undefined
          });
        } catch (createError) {
          const errorPayload = createError?.httpResponse?.data || createError?.response?.data || {};
          const emailErrors = Array.isArray(errorPayload?.errors?.email) ? errorPayload.errors.email : [];
          const duplicateEmail = emailErrors.some((msg) => {
            const normalizedMsg = String(msg || '').toLowerCase();
            return normalizedMsg.includes('disponible') || normalizedMsg.includes('available') || normalizedMsg.includes('already');
          });

          // Fallback anti-race-condition: si l'email est deja pris, recharger et reutiliser le client.
          if (duplicateEmail && normalizedEmail) {
            const retryExisting = await Customer.all();
            const retryCustomers = Array.isArray(retryExisting?.customers) ? retryExisting.customers : [];
            fedapayCustomer = retryCustomers.find((c) =>
              String(c?.email || '').trim().toLowerCase() === normalizedEmail
            );
          }

          if (!fedapayCustomer) {
            throw createError;
          }
        }
      }

      const transactionPayload = {
        customer: {
          id: fedapayCustomer.id
        },
        currency: {
          iso: fedapayService.normalizeCurrency(currency)
        },
        description: description || `Paiement commande ${orderId}`,
        callback_url: callbackUrl,
        amount: Math.round(parseFloat(amount)),
        include: 'customer,currency',
        metadata: {
          orderId,
          provider,
          paymentMethod,
          returnUrl,
          cancelUrl
        }
      };

      const transaction = await Transaction.create(transactionPayload);
      const providerTransactionId = transaction.id ? String(transaction.id) : null;

      if (!providerTransactionId) {
        throw new Error('Réponse FedaPay invalide: transaction id manquant');
      }

      let tokenResponseData = null;
      try {
        tokenResponseData = await transaction.generateToken();
      } catch (tokenError) {
        console.warn('Impossible de générer le token FedaPay:', tokenError?.httpResponse?.data || tokenError?.response?.data || tokenError.message);
      }

      const paymentUrl = fedapayService.getPaymentUrl(tokenResponseData, transaction);

      return {
        providerTransactionId,
        providerStatus: transaction.status || 'pending',
        paymentUrl,
        providerResponse: {
          customer: fedapayCustomer,
          transaction,
          token: tokenResponseData
        }
      };
    } catch (error) {
      const fedapayError = error?.httpResponse?.data || error?.response?.data || error?.message || error;
      console.error(`Erreur paiement FedaPay (${provider || paymentMethod}):`, fedapayError);
      const message = extractPaymentErrorMessage(error, 'Erreur inconnue FedaPay');
      // Remonter un message fournisseur simple pour eviter les prefaces dupliquees.
      throw new Error(message);
    }
  },

  /**
   * Envoyer un versement (payout) vers le mobile money d'un vendeur via FedaPay.
   * Mapping opérateurs Togo/Bénin -> modes FedaPay.
   */
  payoutModeForOperator: (operator, phoneNumber) => {
    const op = String(operator || '').toLowerCase().replace(/\s+/g, '_');
    const modes = {
      'tmoney': 'togocel',      // Togocom TMoney (Togo)
      'togocel': 'togocel',
      'flooz': 'moov_tg',       // Moov Flooz (Togo)
      'moov': 'moov_tg',
      'mtn_momo': 'mtn',        // MTN MoMo (Bénin)
      'mtn': 'mtn',
      'orange_money': 'orange_sn'
    };
    if (modes[op]) return modes[op];
    // Déduire du préfixe téléphonique
    const phone = String(phoneNumber || '');
    if (phone.startsWith('+228')) return 'togocel';
    if (phone.startsWith('+229')) return 'mtn';
    return null;
  },

  phoneCountryForNumber: (phoneNumber) => {
    const phone = String(phoneNumber || '');
    if (phone.startsWith('+228')) return 'tg';
    if (phone.startsWith('+229')) return 'bj';
    if (phone.startsWith('+225')) return 'ci';
    if (phone.startsWith('+221')) return 'sn';
    return 'tg';
  },

  sendVendorPayout: async ({ amount, phoneNumber, operator, firstname, lastname, email, description }) => {
    if (!fedapayService.isConfigured()) {
      throw new Error('FedaPay n\'est pas configuré (FEDAPAY_SECRET_KEY manquant)');
    }

    const mode = fedapayService.payoutModeForOperator(operator, phoneNumber);
    if (!mode) {
      throw new Error(`Opérateur mobile money non supporté par FedaPay : ${operator}`);
    }

    try {
      fedapayService.configureSdk();

      // Retrouver ou créer le client FedaPay du vendeur
      let fedapayCustomer;
      const normalizedEmail = String(email || '').trim().toLowerCase();
      if (normalizedEmail) {
        try {
          const existing = await Customer.all();
          const customers = Array.isArray(existing?.customers) ? existing.customers : [];
          fedapayCustomer = customers.find((c) =>
            String(c?.email || '').trim().toLowerCase() === normalizedEmail
          );
        } catch (lookupError) {
          console.warn('Recherche client FedaPay (payout) ignorée:', extractPaymentErrorMessage(lookupError));
        }
      }

      if (!fedapayCustomer) {
        fedapayCustomer = await Customer.create({
          firstname: firstname || 'Vendeur',
          lastname: lastname || 'AfrikMode',
          email: normalizedEmail || undefined,
          phone_number: {
            number: phoneNumber,
            country: fedapayService.phoneCountryForNumber(phoneNumber)
          }
        });
      }

      const payout = await Payout.create({
        amount: Math.round(parseFloat(amount)),
        currency: { iso: 'XOF' },
        mode,
        customer: { id: fedapayCustomer.id },
        description: description || 'Versement vendeur AfrikMode'
      });

      // Envoi immédiat vers le numéro mobile money
      await payout.sendNow({
        phone_number: {
          number: phoneNumber,
          country: fedapayService.phoneCountryForNumber(phoneNumber)
        }
      });

      return {
        providerPayoutId: payout.id ? String(payout.id) : null,
        providerStatus: payout.status || 'sent',
        mode
      };
    } catch (error) {
      const fedapayError = error?.httpResponse?.data || error?.response?.data || error?.message || error;
      console.error('Erreur payout FedaPay:', fedapayError);
      throw new Error(extractPaymentErrorMessage(error, 'Erreur inconnue FedaPay lors du versement'));
    }
  },

  verifyWebhookSignature: (payload, signature, rawPayload) => {
    if (!PAYMENT_PROVIDERS.FEDAPAY.webhookSecret) {
      return true;
    }

    if (!signature) {
      return false;
    }

    const signingPayload = rawPayload || JSON.stringify(payload);

    const expectedHex = crypto
      .createHmac('sha256', PAYMENT_PROVIDERS.FEDAPAY.webhookSecret)
      .update(signingPayload)
      .digest('hex');

    const expectedBase64 = crypto
      .createHmac('sha256', PAYMENT_PROVIDERS.FEDAPAY.webhookSecret)
      .update(signingPayload)
      .digest('base64');

    let incoming = String(signature).trim();
    if (incoming.startsWith('sha256=')) {
      incoming = incoming.slice(7);
    }

    if (incoming.length === expectedHex.length) {
      return crypto.timingSafeEqual(Buffer.from(incoming), Buffer.from(expectedHex));
    }

    if (incoming.length === expectedBase64.length) {
      return crypto.timingSafeEqual(Buffer.from(incoming), Buffer.from(expectedBase64));
    }

    if (incoming.length !== expectedHex.length) {
      return false;
    }

    return crypto.timingSafeEqual(Buffer.from(incoming), Buffer.from(expectedHex));
  },

  mapStatus: (providerStatus) => {
    const status = String(providerStatus || '').toLowerCase();

    if (['approved', 'transferred', 'completed', 'paid', 'successful', 'success'].includes(status)) {
      return 'completed';
    }

    if (['failed', 'declined', 'canceled', 'cancelled', 'rejected', 'expired'].includes(status)) {
      return 'failed';
    }

    return 'pending';
  },

  /**
   * Récupérer une transaction FedaPay côté serveur (vérification fiable,
   * utilisée par le callback navigateur pour ne jamais faire confiance à l'URL).
   */
  retrieveTransaction: async (transactionId) => {
    if (!fedapayService.isConfigured()) {
      throw new Error('FedaPay n\'est pas configuré');
    }
    fedapayService.configureSdk();
    return Transaction.retrieve(String(transactionId));
  },

  extractWebhookData: (payload) => {
    const eventName = payload?.name || payload?.event || payload?.type;
    const entity = payload?.entity || payload?.data || payload?.transaction || payload?.v1 || payload;
    const tx = entity?.transaction || entity;

    const providerTransactionId = tx?.id || tx?.transaction_id || tx?.reference;
    const providerStatus = tx?.status || payload?.status || eventName || 'pending';

    return {
      providerTransactionId: providerTransactionId ? String(providerTransactionId) : null,
      providerStatus,
      payload
    };
  }
};

/**
 * Utilitaires de cryptographie et sécurité
 */
const cryptoUtils = {
  /**
   * Générer une signature HMAC
   */
  generateSignature: (data, secretKey, algorithm = 'sha256') => {
    return crypto
      .createHmac(algorithm, secretKey)
      .update(data)
      .digest('hex');
  },

  /**
   * Générer un ID de transaction unique
   */
  generateTransactionId: (prefix = 'AFM') => {
    const timestamp = Date.now().toString();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `${prefix}-${timestamp}-${random}`;
  },

  /**
   * Valider la signature d'un webhook
   */
  validateWebhookSignature: (payload, signature, secretKey) => {
    const expectedSignature = cryptoUtils.generateSignature(payload, secretKey);
    return crypto.timingSafeEqual(
      Buffer.from(signature, 'hex'),
      Buffer.from(expectedSignature, 'hex')
    );
  }
};

/**
 * Service TMoney (Togo)
 */
const tmoneyService = {
  /**
   * Initier un paiement TMoney
   */
  initiatePayment: async (paymentData) => {
    const { amount, phoneNumber, description, orderId, customerId } = paymentData;
    
    try {
      const transactionId = cryptoUtils.generateTransactionId('TMO');
      const timestamp = Date.now().toString();
      
      // Préparer les données de la requête
      const requestData = {
        merchant_id: PAYMENT_PROVIDERS.TMONEY.merchantId,
        amount: parseInt(amount),
        phone_number: phoneNumber,
        description: description,
        transaction_id: transactionId,
        callback_url: `${process.env.BASE_URL}/api/payments/webhook/tmoney`,
        return_url: `${process.env.FRONTEND_URL}/payment/success`,
        cancel_url: `${process.env.FRONTEND_URL}/payment/cancel`,
        timestamp: timestamp
      };
      
      // Générer la signature
      const signatureString = `${requestData.merchant_id}${requestData.amount}${requestData.phone_number}${requestData.transaction_id}${timestamp}`;
      const signature = cryptoUtils.generateSignature(signatureString, PAYMENT_PROVIDERS.TMONEY.secretKey);
      
      // Faire la requête à l'API TMoney
      const response = await axios.post(`${PAYMENT_PROVIDERS.TMONEY.baseUrl}/payment/request`, {
        ...requestData,
        signature: signature
      }, {
        headers: {
          'Authorization': `Bearer ${PAYMENT_PROVIDERS.TMONEY.apiKey}`,
          'Content-Type': 'application/json'
        }
      });
      
      // Enregistrer le paiement en base
      await db('payments').insert({
        payment_reference: transactionId,
        order_id: orderId,
        customer_id: customerId,
        payment_method: 'tmoney',
        status: 'pending',
        amount: amount,
        currency: 'FCFA',
        phone_number: phoneNumber,
        operator: 'tmoney',
        provider_transaction_id: response.data.transaction_id,
        provider_response: JSON.stringify(response.data),
        initiated_at: db.fn.now()
      });
      
      return {
        success: true,
        transactionId,
        providerTransactionId: response.data.transaction_id,
        paymentUrl: response.data.payment_url,
        message: response.data.message
      };
      
    } catch (error) {
      console.error('Erreur initiation paiement TMoney:', error);
      throw new Error(`Erreur TMoney: ${error.response?.data?.message || error.message}`);
    }
  },

  /**
   * Vérifier le statut d'un paiement TMoney
   */
  checkPaymentStatus: async (transactionId) => {
    try {
      const response = await axios.get(
        `${PAYMENT_PROVIDERS.TMONEY.baseUrl}/payment/status/${transactionId}`,
        {
          headers: {
            'Authorization': `Bearer ${PAYMENT_PROVIDERS.TMONEY.apiKey}`
          }
        }
      );
      
      return {
        status: response.data.status,
        message: response.data.message,
        data: response.data
      };
      
    } catch (error) {
      console.error('Erreur vérification statut TMoney:', error);
      throw new Error(`Erreur vérification TMoney: ${error.message}`);
    }
  }
};

/**
 * Service Orange Money
 */
const orangeMoneyService = {
  /**
   * Obtenir un token d'accès
   */
  getAccessToken: async () => {
    try {
      const credentials = Buffer.from(
        `${PAYMENT_PROVIDERS.ORANGE_MONEY.clientId}:${PAYMENT_PROVIDERS.ORANGE_MONEY.clientSecret}`
      ).toString('base64');
      
      const response = await axios.post(
        `${PAYMENT_PROVIDERS.ORANGE_MONEY.baseUrl}/oauth/token`,
        'grant_type=client_credentials',
        {
          headers: {
            'Authorization': `Basic ${credentials}`,
            'Content-Type': 'application/x-www-form-urlencoded'
          }
        }
      );
      
      return response.data.access_token;
      
    } catch (error) {
      console.error('Erreur récupération token Orange Money:', error);
      throw new Error('Impossible d\'obtenir le token Orange Money');
    }
  },

  /**
   * Initier un paiement Orange Money
   */
  initiatePayment: async (paymentData) => {
    const { amount, phoneNumber, description, orderId, customerId } = paymentData;
    
    try {
      const accessToken = await orangeMoneyService.getAccessToken();
      const transactionId = cryptoUtils.generateTransactionId('ORA');
      
      const requestData = {
        merchant: {
          id: PAYMENT_PROVIDERS.ORANGE_MONEY.clientId
        },
        customer: {
          phone: phoneNumber
        },
        transaction: {
          amount: parseInt(amount),
          currency: 'XOF', // Franc CFA
          id: transactionId,
          reference: orderId
        },
        callback_url: `${process.env.BASE_URL}/api/payments/webhook/orange-money`,
        return_url: `${process.env.FRONTEND_URL}/payment/success`,
        cancel_url: `${process.env.FRONTEND_URL}/payment/cancel`,
        description: description
      };
      
      const response = await axios.post(
        `${PAYMENT_PROVIDERS.ORANGE_MONEY.baseUrl}/payment/request`,
        requestData,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      // Enregistrer le paiement
      await db('payments').insert({
        payment_reference: transactionId,
        order_id: orderId,
        customer_id: customerId,
        payment_method: 'orange_money',
        status: 'pending',
        amount: amount,
        currency: 'FCFA',
        phone_number: phoneNumber,
        operator: 'orange',
        provider_transaction_id: response.data.txn_id,
        provider_response: JSON.stringify(response.data),
        initiated_at: db.fn.now()
      });
      
      return {
        success: true,
        transactionId,
        providerTransactionId: response.data.txn_id,
        paymentUrl: response.data.payment_url,
        message: 'Paiement initié avec succès'
      };
      
    } catch (error) {
      console.error('Erreur initiation paiement Orange Money:', error);
      throw new Error(`Erreur Orange Money: ${error.response?.data?.message || error.message}`);
    }
  }
};

/**
 * Service principal de paiement
 */
const paymentService = {
  /**
   * Initier un paiement selon la méthode choisie
   */
  initiatePayment: async (paymentData) => {
    const { paymentMethod, amount, phoneNumber, orderId, customerId } = paymentData;
    
    // Valider les données
    if (!paymentMethod || !amount || !orderId || !customerId) {
      throw new Error('Données de paiement incomplètes');
    }

    // mobile_money : le numéro est saisi sur la page FedaPay, pas chez nous.
    const methodsWithoutPhone = ['cash_on_delivery', 'bank_transfer', 'card', 'paypal', 'stripe', 'mobile_money'];
    if (!methodsWithoutPhone.includes(paymentMethod) && !phoneNumber) {
      throw new Error('Numéro de téléphone requis pour le paiement mobile');
    }

    // Valider le format du numéro de téléphone
    if (phoneNumber && !/^\+?[0-9]{8,15}$/.test(phoneNumber.replace(/\s/g, ''))) {
      throw new Error('Format de numéro de téléphone invalide');
    }

    try {
      let result;
      
      // Normaliser les noms de méthodes de paiement (alias)
      const normalizedMethod = paymentMethod === 'mix_by_yas' ? 'tmoney' : 
                               paymentMethod === 'moov_money' ? 'flooz' : 
                               paymentMethod;
      
      switch (normalizedMethod) {
        case 'mobile_money':
          // L'opérateur (Mixx by Yas, Moov, etc.) est choisi directement
          // sur la page sécurisée FedaPay : pas de double saisie côté AfrikMode.
          result = await paymentService.processFedapayPayment({
            ...paymentData,
            provider: 'mobile_money'
          });
          break;

        case 'tmoney':
          result = await paymentService.processFedapayPayment({
            ...paymentData,
            provider: 'tmoney'
          });
          break;
          
        case 'orange_money':
          result = await paymentService.processFedapayPayment({
            ...paymentData,
            provider: 'orange_money'
          });
          break;
          
        case 'flooz':
          result = await paymentService.processFedapayPayment({
            ...paymentData,
            provider: 'flooz'
          });
          break;
          
        case 'mtn_money':
          result = await paymentService.processFedapayPayment({
            ...paymentData,
            provider: 'mtn_money'
          });
          break;

        case 'card':
          result = await paymentService.processFedapayPayment({
            ...paymentData,
            provider: 'card'
          });
          break;
          
        case 'cash_on_delivery':
          result = await paymentService.processCashOnDelivery(paymentData);
          break;
          
        case 'bank_transfer':
          result = await paymentService.processBankTransfer(paymentData);
          break;

        case 'paypal':
        case 'stripe':
          result = await paymentService.processFedapayPayment({
            ...paymentData,
            provider: normalizedMethod
          });
          break;

        default:
          throw new Error(`Méthode de paiement non supportée: ${paymentMethod}`);
      }
      
      return result;
      
    } catch (error) {
      console.error('Erreur initiation paiement:', error);
      
      // Enregistrer l'échec en base
      try {
        await db('payments').insert({
          payment_reference: cryptoUtils.generateTransactionId('FAIL'),
          order_id: orderId,
          customer_id: customerId,
          payment_method: paymentMethod,
          status: 'failed',
          amount: amount,
          currency: 'FCFA',
          net_amount: amount || 0,
          store_payout: 0,
          phone_number: phoneNumber || null,
          failure_reason: error.message,
          initiated_at: db.fn.now()
        });
      } catch (dbError) {
        console.error('Erreur enregistrement échec paiement:', dbError);
      }
      
      throw error;
    }
  },

  /**
   * Traiter un paiement réel via FedaPay
   */
  processFedapayPayment: async (paymentData) => {
    const {
      amount,
      orderId,
      customerId,
      phoneNumber,
      provider,
      paymentMethod,
      description,
      currency
    } = paymentData;

    try {
      const transactionId = cryptoUtils.generateTransactionId('FDP');

      const fedapayResult = await fedapayService.initiatePayment({
        ...paymentData,
        provider,
        paymentMethod
      });

      await db('payments').insert({
        payment_reference: transactionId,
        order_id: orderId,
        customer_id: customerId,
        payment_method: paymentMethod || provider,
        status: 'pending',
        amount: amount,
        currency: fedapayService.normalizeCurrency(currency),
        net_amount: amount,
        store_payout: 0,
        phone_number: phoneNumber || null,
        operator: provider,
        provider_transaction_id: fedapayResult.providerTransactionId,
        provider_response: JSON.stringify(fedapayResult.providerResponse),
        provider_status: fedapayResult.providerStatus,
        initiated_at: db.fn.now()
      });

      return {
        success: true,
        transactionId,
        providerTransactionId: fedapayResult.providerTransactionId,
        paymentUrl: fedapayResult.paymentUrl,
        message: 'Paiement FedaPay initié avec succès'
      };

    } catch (error) {
      console.error(`Erreur paiement FedaPay (${provider || paymentMethod}):`, error?.httpResponse?.data || error?.response?.data || error?.message);
      // Eviter un second wrapping de message: le controleur applique deja le contexte global.
      throw error;
    }
  },

  /**
   * Traiter un paiement à la livraison
   */
  processCashOnDelivery: async (paymentData) => {
    const { amount, orderId, customerId, description } = paymentData;

    try {
      const transactionId = cryptoUtils.generateTransactionId('COD');

      const storePayout = amount * 0.85; // 85% pour le vendeur (15% commission)
      
      await db('payments').insert({
        payment_reference: transactionId,
        order_id: orderId,
        customer_id: customerId,
        payment_method: 'cash_on_delivery',
        status: 'pending',
        amount: amount,
        currency: 'FCFA',
        net_amount: amount,
        store_payout: storePayout,
        initiated_at: db.fn.now()
      });

      return {
        success: true,
        transactionId,
        message: 'Paiement à la livraison enregistré'
      };

    } catch (error) {
      console.error('Erreur paiement à la livraison:', error);
      throw new Error('Erreur lors de l\'enregistrement du paiement à la livraison');
    }
  },

  /**
   * Traiter un paiement par virement bancaire
   */
  processBankTransfer: async (paymentData) => {
    const { amount, orderId, customerId, description } = paymentData;

    try {
      const transactionId = cryptoUtils.generateTransactionId('BANK');

      const storePayout = amount * 0.85; // 85% pour le vendeur (15% commission)
      
      await db('payments').insert({
        payment_reference: transactionId,
        order_id: orderId,
        customer_id: customerId,
        payment_method: 'bank_transfer',
        status: 'pending',
        amount: amount,
        currency: 'FCFA',
        net_amount: amount,
        store_payout: storePayout,
        initiated_at: db.fn.now()
      });

      return {
        success: true,
        transactionId,
        message: 'Virement bancaire enregistré. Instructions envoyées par email.'
      };

    } catch (error) {
      console.error('Erreur virement bancaire:', error);
      throw new Error('Erreur lors de l\'enregistrement du virement bancaire');
    }
  },

  /**
   * Traiter un paiement mobile money (Flooz, MTN, etc.)
   */
  processMobileMoney: async (paymentData) => {
    const { amount, orderId, customerId, phoneNumber, provider, description } = paymentData;

    try {
      const transactionId = cryptoUtils.generateTransactionId(provider.toUpperCase().substring(0, 3));

      await db('payments').insert({
        payment_reference: transactionId,
        order_id: orderId,
        customer_id: customerId,
        payment_method: provider,
        status: 'pending',
        amount: amount,
        currency: 'FCFA',
        net_amount: amount,
        store_payout: 0,
        phone_number: phoneNumber,
        operator: provider,
        initiated_at: db.fn.now()
      });

      return {
        success: true,
        transactionId,
        message: `Paiement ${provider} initié. Veuillez composer le code USSD pour confirmer.`
      };

    } catch (error) {
      console.error(`Erreur paiement ${provider}:`, error);
      throw new Error(`Erreur lors de l'initiation du paiement ${provider}`);
    }
  },

  /**
   * Traiter un paiement par carte (PayPal, Stripe, etc.)
   */
  processCardPayment: async (paymentData) => {
    const { amount, orderId, customerId, paymentMethod, description } = paymentData;

    try {
      const transactionId = cryptoUtils.generateTransactionId(paymentMethod.toUpperCase().substring(0, 3));

      await db('payments').insert({
        payment_reference: transactionId,
        order_id: orderId,
        customer_id: customerId,
        payment_method: paymentMethod,
        status: 'pending',
        amount: amount,
        currency: 'FCFA',
        net_amount: amount,
        store_payout: 0,
        initiated_at: db.fn.now()
      });

      return {
        success: true,
        transactionId,
        message: `Paiement par ${paymentMethod} initié.`
      };

    } catch (error) {
      console.error(`Erreur paiement ${paymentMethod}:`, error);
      throw new Error(`Erreur lors de l'initiation du paiement ${paymentMethod}`);
    }
  },

  /**
   * Traiter les webhooks de paiement
   */
  handleWebhook: async (provider, payload, signature, rawPayload) => {
    try {
      if (provider === 'fedapay') {
        if (!fedapayService.verifyWebhookSignature(payload, signature, rawPayload)) {
          throw new Error('Signature webhook FedaPay invalide');
        }

        const webhookData = fedapayService.extractWebhookData(payload);
        if (!webhookData.providerTransactionId) {
          throw new Error('Webhook FedaPay invalide: transaction id manquant');
        }

        const payment = await db('payments')
          .where({ provider_transaction_id: webhookData.providerTransactionId })
          .first();

        if (!payment) {
          throw new Error(`Paiement introuvable: ${webhookData.providerTransactionId}`);
        }

        // Idempotence : un webhook reçu en double ne doit produire qu'un seul encaissement.
        if (payment.status === 'completed') {
          return {
            success: true,
            message: 'Webhook FedaPay déjà traité (paiement complété)'
          };
        }

        let mappedStatus = fedapayService.mapStatus(webhookData.providerStatus);

        // Vérification du montant : ne jamais marquer "payé" si le montant
        // encaissé chez FedaPay ne correspond pas à celui attendu en base.
        const entity = webhookData.payload?.entity || webhookData.payload?.data || webhookData.payload || {};
        const webhookAmount = Number(entity?.amount ?? entity?.transaction?.amount);
        let amountMismatch = false;
        if (mappedStatus === 'completed' && Number.isFinite(webhookAmount) && webhookAmount > 0) {
          const expectedAmount = Math.round(parseFloat(payment.amount));
          if (Math.abs(webhookAmount - expectedAmount) > 0.01) {
            amountMismatch = true;
            mappedStatus = 'failed';
            console.error(`⚠️ Montant webhook FedaPay (${webhookAmount}) différent du montant attendu (${expectedAmount}) pour le paiement ${payment.id}`);
          }
        }

        const updateData = {
          status: mappedStatus,
          provider_status: webhookData.providerStatus,
          webhook_data: JSON.stringify(webhookData.payload),
          webhook_received_at: db.fn.now(),
          webhook_verified: true,
          updated_at: db.fn.now()
        };

        if (mappedStatus === 'completed') {
          updateData.completed_at = db.fn.now();
          updateData.processed_at = db.fn.now();
        }

        if (mappedStatus === 'failed') {
          updateData.failure_reason = amountMismatch
            ? 'Montant du webhook différent du montant attendu'
            : 'Paiement refusé/échoué côté FedaPay';
        }

        await db('payments')
          .where({ id: payment.id })
          .update(updateData);

        if (payment.order_id) {
          await paymentService.syncOrderAfterPayment(payment.order_id, mappedStatus);
        }

        return {
          success: true,
          message: 'Webhook FedaPay traité avec succès'
        };
      }

      // Valider la signature
      const secretKey = PAYMENT_PROVIDERS[provider.toUpperCase()]?.secretKey;
      if (secretKey && !cryptoUtils.validateWebhookSignature(JSON.stringify(payload), signature, secretKey)) {
        throw new Error('Signature webhook invalide');
      }
      
      const { transaction_id, status, amount } = payload;
      
      // Mettre à jour le paiement
      const payment = await db('payments')
        .where({ provider_transaction_id: transaction_id })
        .first();
      
      if (!payment) {
        throw new Error(`Paiement introuvable: ${transaction_id}`);
      }
      
      const updateData = {
        status: status === 'SUCCESS' ? 'completed' : 'failed',
        provider_status: status,
        webhook_data: JSON.stringify(payload),
        webhook_received_at: db.fn.now(),
        webhook_verified: true
      };
      
      if (status === 'SUCCESS') {
        updateData.completed_at = db.fn.now();
        updateData.processed_at = db.fn.now();
      }
      
      await db('payments')
        .where({ id: payment.id })
        .update(updateData);
      
      // Mettre à jour le statut de la commande
      if (status === 'SUCCESS') {
        await db('orders')
          .where({ id: payment.order_id })
          .update({
            status: 'paid',
            payment_status: 'paid',
            payment_date: db.fn.now()
          });
      }
      
      return {
        success: true,
        message: 'Webhook traité avec succès'
      };
      
    } catch (error) {
      console.error('Erreur traitement webhook:', error);
      throw error;
    }
  },

  /**
   * Répercuter le résultat d'un paiement sur la commande (machine à états).
   * - completed : pending -> paid (jamais de retour en arrière depuis un état avancé)
   * - failed    : payment_status -> failed, la commande reste "pending" pour permettre une nouvelle tentative
   */
  syncOrderAfterPayment: async (orderId, paymentStatus) => {
    const order = await db('orders')
      .select(['id', 'status', 'payment_status'])
      .where({ id: orderId })
      .first();

    if (!order) {
      return;
    }

    if (paymentStatus === 'completed') {
      // Ne promouvoir que depuis un état initial : une commande déjà
      // confirmée/expédiée ne doit pas être écrasée par un webhook tardif.
      if (['pending', 'paid'].includes(order.status)) {
        await db('orders')
          .where({ id: orderId })
          .update({
            status: 'paid',
            payment_status: 'paid',
            payment_date: db.fn.now(),
            updated_at: db.fn.now()
          });
      } else {
        await db('orders')
          .where({ id: orderId })
          .update({
            payment_status: 'paid',
            payment_date: db.fn.now(),
            updated_at: db.fn.now()
          });
      }
      return;
    }

    if (paymentStatus === 'failed' && order.payment_status === 'pending') {
      await db('orders')
        .where({ id: orderId })
        .update({
          payment_status: 'failed',
          updated_at: db.fn.now()
        });
    }
  },

  /**
   * Confirmer une transaction FedaPay depuis le callback navigateur.
   * Le statut est TOUJOURS re-vérifié auprès de l'API FedaPay côté serveur :
   * les paramètres d'URL du navigateur ne sont jamais considérés comme fiables.
   */
  confirmFedapayTransaction: async (providerTransactionId) => {
    const payment = await db('payments')
      .where({ provider_transaction_id: String(providerTransactionId) })
      .first();

    if (!payment) {
      throw new Error(`Paiement introuvable: ${providerTransactionId}`);
    }

    // Idempotence : déjà confirmé par le webhook.
    if (payment.status === 'completed') {
      return { payment, status: 'completed', orderId: payment.order_id };
    }

    let transaction;
    try {
      transaction = await fedapayService.retrieveTransaction(providerTransactionId);
    } catch (error) {
      console.error('Erreur vérification transaction FedaPay:', extractPaymentErrorMessage(error));
      // Impossible de vérifier : rester en pending, le webhook tranchera.
      return { payment, status: payment.status, orderId: payment.order_id };
    }

    let mappedStatus = fedapayService.mapStatus(transaction?.status);

    // Même vérification de montant que pour le webhook.
    const transactionAmount = Number(transaction?.amount);
    if (mappedStatus === 'completed' && Number.isFinite(transactionAmount) && transactionAmount > 0) {
      const expectedAmount = Math.round(parseFloat(payment.amount));
      if (Math.abs(transactionAmount - expectedAmount) > 0.01) {
        console.error(`⚠️ Montant FedaPay (${transactionAmount}) différent du montant attendu (${expectedAmount}) pour le paiement ${payment.id}`);
        mappedStatus = 'failed';
      }
    }

    if (mappedStatus !== payment.status) {
      const updateData = {
        status: mappedStatus,
        provider_status: transaction?.status || payment.provider_status,
        updated_at: db.fn.now()
      };

      if (mappedStatus === 'completed') {
        updateData.completed_at = db.fn.now();
        updateData.processed_at = db.fn.now();
      }

      if (mappedStatus === 'failed') {
        updateData.failure_reason = 'Paiement non abouti (annulé, refusé ou montant incorrect)';
      }

      await db('payments')
        .where({ id: payment.id })
        .update(updateData);

      if (payment.order_id) {
        await paymentService.syncOrderAfterPayment(payment.order_id, mappedStatus);
      }
    }

    return { payment, status: mappedStatus, orderId: payment.order_id };
  },

  /**
   * Obtenir les méthodes de paiement disponibles
   */
  getAvailablePaymentMethods: (country = 'TG') => {
    const fedapayEnabled = fedapayService.isConfigured();

    const methods = [
      {
        id: 'cash_on_delivery',
        name: 'Paiement à la livraison',
        icon: 'cash',
        available: true,
        fees: 0,
        description: 'Payez en espèces lors de la réception'
      }
    ];
    
    // TMoney et Flooz (Togo)
    if (country === 'TG') {
      methods.push({
        id: 'tmoney',
        name: 'Mixx by Yas',
        icon: 'tmoney',
        available: fedapayEnabled,
        fees: 1.5,
        description: 'Paiement via FedaPay - Mixx by Yas'
      });
      
      methods.push({
        id: 'flooz',
        name: 'MOOV Money',
        icon: 'flooz',
        available: fedapayEnabled,
        fees: 1.5,
        description: 'Paiement via FedaPay - MOOV Money'
      });

      methods.push({
        id: 'card',
        name: 'Carte bancaire',
        icon: 'card',
        available: fedapayEnabled,
        fees: 2.5,
        description: 'Paiement sécurisé via FedaPay'
      });
    }
    
    // Orange Money (multi-pays)
    if (PAYMENT_PROVIDERS.ORANGE_MONEY.countries.includes(country)) {
      methods.push({
        id: 'orange_money',
        name: 'Orange Money',
        icon: 'orange-money',
        available: fedapayEnabled,
        fees: 2.0,
        description: 'Paiement via FedaPay - Orange Money'
      });
    }
    
    // MTN Money
    if (PAYMENT_PROVIDERS.MTN_MONEY.countries.includes(country)) {
      methods.push({
        id: 'mtn_money',
        name: 'MTN Mobile Money',
        icon: 'mtn-money',
        available: fedapayEnabled,
        fees: 2.0,
        description: 'Paiement via FedaPay - MTN Mobile Money'
      });
    }
    
    return methods.filter(method => method.available);
  },

  /**
   * Calculer les frais de paiement
   */
  calculatePaymentFees: (amount, paymentMethod) => {
    const method = paymentService.getAvailablePaymentMethods().find(m => m.id === paymentMethod);
    
    if (!method) {
      return 0;
    }
    
    if (paymentMethod === 'cash_on_delivery') {
      return 0;
    }
    
    // Frais en pourcentage
    const feeRate = method.fees / 100;
    const fees = Math.round(amount * feeRate);
    
    // Frais minimum et maximum
    const minFee = 100; // 100 FCFA minimum
    const maxFee = 2000; // 2000 FCFA maximum
    
    return Math.max(minFee, Math.min(fees, maxFee));
  }
};

module.exports = {
  paymentService,
  fedapayService,
  cryptoUtils,
  PAYMENT_PROVIDERS
};