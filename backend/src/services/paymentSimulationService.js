const db = require('../config/database');
const { v4: uuidv4 } = require('uuid');

/**
 * Service de simulation de paiement pour développement et tests
 * Simule le comportement des providers de paiement (Mixx by Yas, MOOV Money, etc.)
 */

/**
 * Scénarios de simulation disponibles
 */
const SCENARIOS = {
  SUCCESS: 'success',
  FAILURE: 'failure',
  TIMEOUT: 'timeout',
  INSUFFICIENT_FUNDS: 'insufficient_funds',
  INVALID_PHONE: 'invalid_phone',
  CARD_EXPIRED: 'card_expired',
  CARD_DECLINED: 'card_declined',
  NETWORK_ERROR: 'network_error'
};

/**
 * Étapes de traitement par méthode de paiement
 */
const PAYMENT_STEPS = {
  tmoney: [
    { step: 1, message: 'Initialisation du paiement Mixx by Yas...', duration: 500 },
    { step: 2, message: 'Vérification du numéro de téléphone...', duration: 800 },
    { step: 3, message: 'Envoi de la demande de paiement...', duration: 1000 },
    { step: 4, message: 'Attente de confirmation client...', duration: 1500 },
    { step: 5, message: 'Vérification du solde...', duration: 700 },
    { step: 6, message: 'Finalisation du paiement...', duration: 500 }
  ],
  flooz: [
    { step: 1, message: 'Connexion au service MOOV Money...', duration: 600 },
    { step: 2, message: 'Validation des informations...', duration: 700 },
    { step: 3, message: 'Envoi de la notification au client...', duration: 1200 },
    { step: 4, message: 'Attente de validation PIN...', duration: 1800 },
    { step: 5, message: 'Traitement du paiement...', duration: 900 },
    { step: 6, message: 'Confirmation de la transaction...', duration: 400 }
  ],
  orange_money: [
    { step: 1, message: 'Initialisation Orange Money...', duration: 550 },
    { step: 2, message: 'Vérification du compte...', duration: 750 },
    { step: 3, message: 'Demande de paiement envoyée...', duration: 1100 },
    { step: 4, message: 'En attente de confirmation...', duration: 1600 },
    { step: 5, message: 'Validation du paiement...', duration: 800 },
    { step: 6, message: 'Transaction complétée...', duration: 450 }
  ],
  mtn_money: [
    { step: 1, message: 'Connexion MTN Mobile Money...', duration: 600 },
    { step: 2, message: 'Authentification du compte...', duration: 800 },
    { step: 3, message: 'Initiation du paiement...', duration: 1000 },
    { step: 4, message: 'Confirmation client requise...', duration: 1700 },
    { step: 5, message: 'Débition du compte...', duration: 850 },
    { step: 6, message: 'Paiement réussi...', duration: 500 }
  ],
  card: [
    { step: 1, message: 'Vérification de la carte...', duration: 400 },
    { step: 2, message: 'Validation CVV et date d\'expiration...', duration: 600 },
    { step: 3, message: 'Connexion à la banque...', duration: 900 },
    { step: 4, message: 'Authentification 3D Secure...', duration: 1500 },
    { step: 5, message: 'Autorisation du paiement...', duration: 1000 },
    { step: 6, message: 'Capture des fonds...', duration: 700 }
  ],
  test_success: [
    { step: 1, message: 'Test: Initialisation...', duration: 300 },
    { step: 2, message: 'Test: Validation...', duration: 300 },
    { step: 3, message: 'Test: Succès garanti...', duration: 400 }
  ]
};

/**
 * Messages d'erreur par scénario
 */
const ERROR_MESSAGES = {
  [SCENARIOS.FAILURE]: {
    code: 'PAYMENT_FAILED',
    message: 'Le paiement a échoué. Veuillez réessayer.',
    details: 'Erreur générale lors du traitement du paiement'
  },
  [SCENARIOS.TIMEOUT]: {
    code: 'PAYMENT_TIMEOUT',
    message: 'Le délai de paiement a expiré. Veuillez réessayer.',
    details: 'Aucune réponse du client dans le délai imparti'
  },
  [SCENARIOS.INSUFFICIENT_FUNDS]: {
    code: 'INSUFFICIENT_FUNDS',
    message: 'Solde insuffisant pour effectuer cette transaction.',
    details: 'Le compte ne dispose pas des fonds nécessaires'
  },
  [SCENARIOS.INVALID_PHONE]: {
    code: 'INVALID_PHONE',
    message: 'Numéro de téléphone invalide ou non enregistré.',
    details: 'Le numéro fourni n\'est pas associé à un compte Mobile Money'
  },
  [SCENARIOS.CARD_EXPIRED]: {
    code: 'CARD_EXPIRED',
    message: 'Votre carte bancaire a expiré.',
    details: 'La date d\'expiration de la carte est dépassée'
  },
  [SCENARIOS.CARD_DECLINED]: {
    code: 'CARD_DECLINED',
    message: 'Paiement refusé par votre banque.',
    details: 'La transaction a été refusée par l\'émetteur de la carte'
  },
  [SCENARIOS.NETWORK_ERROR]: {
    code: 'NETWORK_ERROR',
    message: 'Erreur de connexion. Veuillez vérifier votre connexion internet.',
    details: 'Impossible de contacter le serveur de paiement'
  }
};

/**
 * Classe de service de simulation
 */
class PaymentSimulationService {
  /**
   * Traiter un paiement en mode simulation
   */
  async processPayment(paymentData) {
    const {
      orderId,
      amount,
      paymentMethod,
      phoneNumber,
      scenario = SCENARIOS.SUCCESS,
      delay = 3000,
      currency = 'FCFA',
      userId
    } = paymentData;

    console.log('\n🎭 ===== SIMULATION DE PAIEMENT =====');
    console.log(`💳 Méthode: ${paymentMethod}`);
    console.log(`💰 Montant: ${amount} ${currency}`);
    console.log(`📱 Téléphone: ${phoneNumber || 'N/A'}`);
    console.log(`🎬 Scénario: ${scenario}`);
    console.log(`⏱️  Délai: ${delay}ms`);
    console.log(`👤 User ID: ${userId || 'N/A'}`);
    console.log(`📦 Order ID: ${orderId || 'N/A'}`);
    console.log('=====================================\n');

    // Générer un ID de transaction unique
    const transactionId = `SIM-${Date.now()}-${uuidv4().substring(0, 8)}`;

    // Construire l'objet d'insertion - order_id est optionnel pour les tests
    const paymentRecord = {
      id: uuidv4(),
      payment_reference: transactionId, // Obligatoire et unique
      customer_id: userId, // Utiliser le userId fourni
      payment_method: paymentMethod,
      amount: amount,
      currency: currency,
      net_amount: amount, // Obligatoire
      store_payout: amount * 0.90, // Obligatoire - 90% pour le vendeur (10% commission)
      status: 'pending',
      provider_status: 'INITIATED',
      provider_transaction_id: transactionId,
      phone_number: phoneNumber,
      operator: this.getOperatorFromMethod(paymentMethod),
      metadata: JSON.stringify({
        simulation: true,
        scenario: scenario,
        simulated_at: new Date().toISOString(),
        is_test_payment: !orderId // Marquer comme test si pas d'orderId
      }),
      created_at: db.fn.now()
    };

    // Ajouter order_id seulement s'il existe (pour éviter l'erreur FK)
    if (orderId) {
      paymentRecord.order_id = orderId;
    }

    // Créer l'enregistrement de paiement en BDD
    const [payment] = await db('payments').insert(paymentRecord).returning('*');

    console.log(`✅ Paiement créé en BDD: ${payment.id}`);
    console.log(`🔑 Transaction ID: ${transactionId}`);

    // Retourner immédiatement les informations initiales
    return {
      success: true,
      transactionId: transactionId,
      paymentId: payment.id,
      status: 'pending',
      message: 'Paiement en cours de traitement',
      steps: this.getStepsForMethod(paymentMethod),
      estimatedTime: this.calculateEstimatedTime(paymentMethod),
      metadata: {
        orderId: orderId,
        amount: amount,
        currency: currency,
        method: paymentMethod,
        scenario: scenario
      }
    };
  }

  /**
   * Simuler la progression du paiement (appelé en arrière-plan)
   */
  async simulatePaymentProgress(transactionId, scenario, paymentMethod) {
    const steps = this.getStepsForMethod(paymentMethod);

    console.log(`\n🔄 Début de la simulation pour ${transactionId}`);

    // Simuler chaque étape
    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];

      await this.sleep(step.duration);

      console.log(`   📍 Étape ${step.step}/${steps.length}: ${step.message}`);

      // Mettre à jour le statut en BDD
      await db('payments')
        .where({ provider_transaction_id: transactionId })
        .orWhere({ payment_reference: transactionId })
        .update({
          provider_status: `STEP_${step.step}`,
          updated_at: db.fn.now()
        });
    }

    // Finaliser selon le scénario
    const finalStatus = scenario === SCENARIOS.SUCCESS ? 'completed' : 'failed';
    const providerStatus = scenario === SCENARIOS.SUCCESS ? 'SUCCESS' : 'FAILED';

    const updateData = {
      status: finalStatus,
      provider_status: providerStatus,
      provider_response: JSON.stringify({
        scenario: scenario,
        timestamp: new Date().toISOString(),
        ...(scenario !== SCENARIOS.SUCCESS && ERROR_MESSAGES[scenario])
      }),
      updated_at: db.fn.now()
    };

    if (finalStatus === 'completed') {
      updateData.completed_at = db.fn.now();
      updateData.processed_at = db.fn.now();
    } else if (finalStatus === 'failed') {
      updateData.failure_reason = ERROR_MESSAGES[scenario]?.message || 'Paiement échoué';
    }

    await db('payments')
      .where({ provider_transaction_id: transactionId })
      .orWhere({ payment_reference: transactionId })
      .update(updateData);

    // Mettre à jour la commande
    if (finalStatus === 'completed') {
      const payment = await db('payments')
        .where({ provider_transaction_id: transactionId })
        .orWhere({ payment_reference: transactionId })
        .first();

      if (payment && payment.order_id) {
        await db('orders')
          .where({ id: payment.order_id })
          .update({
            payment_status: 'paid',
            updated_at: db.fn.now()
          });
      }

      console.log(`✅ Simulation réussie: ${transactionId}`);
    } else {
      console.log(`❌ Simulation échouée: ${transactionId} - ${ERROR_MESSAGES[scenario]?.message}`);
    }

    return {
      success: finalStatus === 'completed',
      status: finalStatus,
      error: finalStatus === 'failed' ? ERROR_MESSAGES[scenario] : null
    };
  }

  /**
   * Obtenir le statut actuel d'un paiement
   */
  async getPaymentStatus(transactionId) {
    const payment = await db('payments')
      .where({ provider_transaction_id: transactionId })
      .orWhere({ payment_reference: transactionId })
      .first();

    if (!payment) {
      return {
        success: false,
        error: {
          code: 'PAYMENT_NOT_FOUND',
          message: 'Paiement introuvable'
        }
      };
    }

    const response = {
      success: true,
      transactionId: payment.provider_transaction_id || payment.payment_reference,
      paymentId: payment.id,
      status: payment.status,
      providerStatus: payment.provider_status,
      amount: parseFloat(payment.amount),
      currency: payment.currency,
      paymentMethod: payment.payment_method,
      createdAt: payment.created_at,
      updatedAt: payment.updated_at
    };

    if (payment.status === 'completed') {
      response.paidAt = payment.completed_at;
    }

    if (payment.status === 'failed') {
      response.failedAt = payment.updated_at;
      let providerResponse = null;
      if (payment.provider_response) {
        try {
          providerResponse = typeof payment.provider_response === 'string'
            ? JSON.parse(payment.provider_response)
            : payment.provider_response;
        } catch (e) {
          providerResponse = payment.provider_response;
        }
      }

      response.error = {
        code: 'PAYMENT_FAILED',
        message: payment.failure_reason,
        details: providerResponse
      };
    }

    return response;
  }

  /**
   * Simuler un webhook (pour tester les callbacks)
   */
  async simulateWebhook(transactionId, status, provider, delay = 2000) {
    console.log(`\n🔔 Simulation webhook pour ${transactionId}`);
    console.log(`   Provider: ${provider}`);
    console.log(`   Status: ${status}`);
    console.log(`   Délai: ${delay}ms`);

    await this.sleep(delay);

    const webhookData = {
      transaction_id: transactionId,
      status: status,
      provider: provider,
      timestamp: new Date().toISOString(),
      signature: this.generateFakeSignature(transactionId, status)
    };

    // Mettre à jour le paiement
    const updateData = {
      provider_status: status,
      status: status === 'SUCCESS' ? 'completed' : 'failed',
      webhook_received_at: db.fn.now(),
      provider_response: JSON.stringify(webhookData),
      updated_at: db.fn.now()
    };

    if (status === 'SUCCESS') {
      updateData.paid_at = db.fn.now();
    } else if (status === 'FAILED') {
      updateData.failed_at = db.fn.now();
      updateData.failure_reason = 'Webhook indique un échec';
    }

    await db('payments')
      .where({ transaction_id: transactionId })
      .update(updateData);

    console.log(`✅ Webhook simulé avec succès`);

    return {
      success: true,
      webhookData: webhookData
    };
  }

  /**
   * Obtenir les étapes pour une méthode de paiement
   */
  getStepsForMethod(method) {
    // Normaliser les alias
    const normalizedMethod = method === 'mix_by_yas' ? 'tmoney' : 
                             method === 'moov_money' ? 'flooz' : 
                             method;
    return PAYMENT_STEPS[normalizedMethod] || PAYMENT_STEPS.test_success;
  }

  /**
   * Calculer le temps estimé total
   */
  calculateEstimatedTime(method) {
    const steps = this.getStepsForMethod(method);
    return steps.reduce((total, step) => total + step.duration, 0);
  }

  /**
   * Obtenir l'opérateur à partir de la méthode de paiement
   */
  getOperatorFromMethod(method) {
    // Normaliser les alias
    const normalizedMethod = method === 'mix_by_yas' ? 'tmoney' : 
                             method === 'moov_money' ? 'flooz' : 
                             method;
    const operators = {
      'tmoney': 'Togocom',
      'flooz': 'Moov Africa',
      'orange_money': 'Orange',
      'mtn_money': 'MTN',
      'card': 'Bank Card',
      'test_success': 'Test Provider',
      'test_failure': 'Test Provider',
      'test_pending': 'Test Provider'
    };
    return operators[normalizedMethod] || 'Unknown';
  }

  /**
   * Utilitaire: Sleep
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Générer une fausse signature pour le webhook
   */
  generateFakeSignature(transactionId, status) {
    const crypto = require('crypto');
    const data = `${transactionId}${status}${Date.now()}`;
    return crypto.createHash('sha256').update(data).digest('hex');
  }

  /**
   * Réinitialiser tous les paiements de test
   */
  async resetTestPayments() {
    const deleted = await db('payments')
      .whereRaw("metadata::text LIKE '%\"simulation\":true%'")
      .orWhere('payment_method', 'like', 'test_%')
      .delete();

    console.log(`🧹 ${deleted} paiement(s) de test supprimé(s)`);

    return {
      success: true,
      deleted: deleted
    };
  }
}

module.exports = new PaymentSimulationService();
