const db = require('../config/database');
const { paginate } = require('../config/database');
const { asyncHandler, commonErrors } = require('../middleware/errorHandler');
const { paymentService } = require('../services/paymentService');
const emailService = require('../services/emailService');
const NotificationHelpers = require('../services/notificationHelpers');
const ReferralService = require('../services/referralService');
const { getImageUrl } = require('../utils/imageHelper');

/**
 * Générer un numéro de commande unique
 */
const generateOrderNumber = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  
  return `AFM-${year}${month}${day}-${random}`;
};

/**
 * Options de livraison : SOURCE UNIQUE DE VERITE.
 * Le front les charge via GET /api/orders/shipping/options et le total
 * de la commande est recalculé ici à partir du même barème.
 */
const SHIPPING_OPTIONS = [
  { id: 'standard', name: 'Livraison Standard', duration: '3-5 jours', price: 0 },
  { id: 'express', name: 'Livraison Express', duration: '1-2 jours', price: 0 },
  { id: 'pickup', name: 'Retrait chez le créateur', duration: 'Dès que prêt', price: 0 }
];

const FREE_SHIPPING_THRESHOLD = 50000; // Livraison standard offerte au-dessus de 50 000 FCFA

/**
 * Machine à états des commandes : transitions autorisées.
 * Empêche les incohérences du type « livrée -> confirmée » ou
 * « annulée -> expédiée ».
 */
const ORDER_STATUS_TRANSITIONS = {
  pending: ['paid', 'confirmed', 'cancelled'],
  paid: ['confirmed', 'processing', 'cancelled', 'refunded'],
  confirmed: ['processing', 'shipped', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: ['returned'],
  cancelled: [],
  refunded: [],
  returned: ['refunded']
};

/**
 * Récupérer les options de livraison
 * GET /api/orders/shipping/options
 */
const getShippingOptions = asyncHandler(async (req, res) => {
  res.json(SHIPPING_OPTIONS);
});

/**
 * Créer une nouvelle commande
 * POST /api/orders
 */
const createOrder = asyncHandler(async (req, res) => {
  const {
    items, // Array d'objets { productId, quantity, variantName, customization }
    deliveryAddress,
    billingAddress,
    paymentMethod,
    phoneNumber,
    customerNotes,
    couponCode,
    deliveryMethod = 'standard'
  } = req.body;

  // Validation des données requises
  if (!items || items.length === 0) {
    throw commonErrors.badRequest('Aucun article dans la commande');
  }

  // Vérifier l'adresse de livraison (accepter address ou address_line_1)
  const addressField = deliveryAddress?.address || deliveryAddress?.address_line_1;
  if (!deliveryAddress || !addressField || !deliveryAddress.city) {
    throw commonErrors.badRequest('Adresse de livraison incomplète');
  }

  // Normaliser l'adresse pour s'assurer qu'elle a un champ 'address'
  if (deliveryAddress.address_line_1 && !deliveryAddress.address) {
    deliveryAddress.address = deliveryAddress.address_line_1;
  }

  if (!paymentMethod) {
    throw commonErrors.badRequest('Méthode de paiement requise');
  }

  // Vérifier les produits et calculer les prix
  const validatedItems = [];
  let subtotal = 0;
  let totalWeight = 0;

  for (const item of items) {
    const product = await db('products')
      .select([
        'id', 'name', 'slug', 'price', 'stock_quantity', 'store_id',
        'shipping_weight', 'requires_shipping', 'customizable', 'status'
      ])
      .where({ id: item.productId })
      .where('status', 'active')
      .whereNull('deleted_at')
      .first();

    if (!product) {
      throw commonErrors.notFound(`Produit avec ID ${item.productId} introuvable`);
    }

    // Vérifier le stock
    if (product.stock_quantity < item.quantity) {
      throw commonErrors.badRequest(
        `Stock insuffisant pour ${product.name}. Stock disponible: ${product.stock_quantity}`
      );
    }

    // Calculer le prix de l'article
    const unitPrice = parseFloat(product.price);
    const totalPrice = unitPrice * item.quantity;
    
    subtotal += totalPrice;
    totalWeight += (product.shipping_weight || 0) * item.quantity;

    validatedItems.push({
      productId: product.id,
      productName: product.name,
      productSlug: product.slug,
      storeId: product.store_id,
      quantity: item.quantity,
      unitPrice,
      totalPrice,
      variantName: item.variantName || null,
      customization: product.customizable && item.customization ? item.customization : null,
      shippingWeight: product.shipping_weight || 0,
      requiresShipping: product.requires_shipping
    });
  }

  // Vérifier que tous les articles viennent de la même boutique (pour simplifier)
  const storeIds = [...new Set(validatedItems.map(item => item.storeId))];
  if (storeIds.length > 1) {
    throw commonErrors.badRequest('Les articles doivent provenir de la même boutique pour cette commande');
  }

  const storeId = storeIds[0];

  // Calculer les frais de livraison côté serveur à partir du même barème
  // que celui affiché au client (jamais basé sur un montant envoyé par le front).
  const shippingOption = SHIPPING_OPTIONS.find(opt => opt.id === deliveryMethod) || SHIPPING_OPTIONS[0];
  let shippingCost = 0;
  if (validatedItems.some(item => item.requiresShipping) && shippingOption.id !== 'pickup') {
    shippingCost = shippingOption.price;
    // Livraison standard offerte au-dessus du seuil
    if (shippingOption.id === 'standard' && subtotal >= FREE_SHIPPING_THRESHOLD) {
      shippingCost = 0;
    }
  }

  // Appliquer le coupon de réduction
  let discountAmount = 0;
  let appliedCoupon = null;
  if (couponCode) {
    try {
      const Coupon = require('../models/Coupon');
      
      // Préparer les données de commande pour validation
      const orderData = {
        subtotal: subtotal,
        total: subtotal + shippingCost,
        shipping_cost: shippingCost,
        items: items.map(item => ({
          product_id: item.product_id,
          quantity: item.quantity,
          price: item.price
        }))
      };

      // Valider le coupon
      const validationResult = await Coupon.validateCoupon(
        couponCode, 
        req.user.id, 
        orderData, 
        req.user.tenantId
      );

      if (validationResult.isValid) {
        // Appliquer le coupon
        const applicationResult = await Coupon.applyCoupon(
          validationResult.coupon,
          orderData,
          validationResult.applicableItems
        );

        discountAmount = applicationResult.discountAmount;
        appliedCoupon = validationResult.coupon;

        // Ajuster les frais de livraison si coupon livraison gratuite
        if (applicationResult.freeShipping) {
          shippingCost = 0;
        }
      } else {
        return res.status(400).json({
          success: false,
          message: validationResult.error,
          errorCode: validationResult.errorCode
        });
      }
    } catch (couponError) {
      console.error('Erreur validation coupon:', couponError);
      return res.status(400).json({
        success: false,
        message: 'Erreur lors de la validation du coupon'
      });
    }
  }

  // Frais de paiement : ABSORBES par la plateforme (pas de frais surprise).
  // Le total facturé correspond exactement à celui affiché dans le récapitulatif.
  const paymentFees = 0;

  // Montant total : recalculé intégralement côté serveur
  const totalAmount = subtotal + shippingCost - discountAmount;

  // Commencer la transaction
  const trx = await db.transaction();

  try {
    // Générer le numéro de commande
    const orderNumber = generateOrderNumber();

    // Créer la commande
    const [order] = await trx('orders')
      .insert({
        order_number: orderNumber,
        customer_id: req.user.id,
        store_id: storeId,
        status: 'pending',
        subtotal,
        shipping_cost: shippingCost,
        discount_amount: discountAmount,
        total_amount: totalAmount,
        currency: 'FCFA',
        coupon_code: couponCode,
        delivery_address: JSON.stringify({
          ...deliveryAddress,
          coordinates: deliveryAddress.coordinates || null
        }),
        billing_address: JSON.stringify(billingAddress || deliveryAddress),
        delivery_method: deliveryMethod,
        delivery_notes: customerNotes,
        customer_phone: phoneNumber || req.user.phone,
        customer_email: req.user.email,
        customer_name: `${req.user.firstName} ${req.user.lastName}`,
        payment_method: paymentMethod,
        payment_status: 'pending',
        language: req.user.preferredLanguage || 'fr',
        source: 'web',
        created_by: req.user.id,
        tenant_id: req.user.tenantId
      })
      .returning('*');

    // Créer les articles de commande
    const orderItems = validatedItems.map(item => ({
      order_id: order.id,
      product_id: item.productId,
      store_id: item.storeId,
      product_name: item.productName,
      variant_name: item.variantName,
      quantity: item.quantity,
      unit_price: item.unitPrice,
      total_price: item.totalPrice,
      customization_details: item.customization,
      status: 'pending'
    }));

    await trx('order_items').insert(orderItems);

    // Décrémenter le stock immédiatement (restauré en cas d'annulation ou d'échec de paiement)
    for (const item of validatedItems) {
      await trx('products')
        .where({ id: item.productId })
        .decrement('stock_quantity', item.quantity);
    }

    // Enregistrer l'utilisation du coupon si applicable
    if (appliedCoupon && discountAmount > 0) {
      try {
        const Coupon = require('../models/Coupon');
        await Coupon.recordUsage(
          appliedCoupon.id,
          req.user.id,
          order.id,
          {
            discountAmount: discountAmount,
            orderTotal: subtotal + shippingCost,
            finalTotal: totalAmount,
            couponType: appliedCoupon.type,
            couponValue: appliedCoupon.value,
            appliedToItems: validatedItems.map(item => ({
              product_id: item.productId,
              quantity: item.quantity,
              price: item.unitPrice
            }))
          },
          req.user.tenantId
        );
      } catch (couponUsageError) {
        console.error('Erreur enregistrement utilisation coupon:', couponUsageError);
        // Ne pas faire échouer la commande pour cela, mais logger l'erreur
      }
    }

    // Confirmer la transaction
    await trx.commit();

    // Initier le paiement si ce n'est pas un paiement à la livraison ou virement bancaire
    let paymentResult = null;
    const offlinePaymentMethods = ['cash_on_delivery', 'bank_transfer'];
    if (!offlinePaymentMethods.includes(paymentMethod)) {
      try {
        paymentResult = await paymentService.initiatePayment({
          orderId: order.id,
          customerId: req.user.id,
          amount: totalAmount,
          currency: 'FCFA',
          paymentMethod,
          phoneNumber: phoneNumber || req.user.phone,
          description: `Commande ${orderNumber} - AfrikMode`
        });
      } catch (paymentError) {
        console.error('Erreur initiation paiement:', paymentError);
        // La commande est créée mais le paiement n'a pas pu être initié :
        // statuts cohérents (annulée + paiement échoué) et stock libéré.
        await db('orders')
          .where({ id: order.id })
          .update({ 
            status: 'cancelled',
            payment_status: 'failed',
            admin_notes: `Erreur paiement: ${paymentError.message}`,
            updated_at: db.fn.now()
          });

        // Restaurer le stock décrémenté à la commande
        for (const item of validatedItems) {
          await db('products')
            .where({ id: item.productId })
            .increment('stock_quantity', item.quantity);
        }

        const paymentErrorMessage = String(paymentError?.message || 'Erreur de paiement')
          .replace(/^Erreur lors de l'initiation du paiement(?:\s+FedaPay)?:\s*/i, '');
          
        throw commonErrors.badRequest(`Erreur lors de l'initiation du paiement: ${paymentErrorMessage}`);
      }
    } else {
      // Pour les paiements hors ligne (cash on delivery, bank transfer)
      try {
        paymentResult = await paymentService.initiatePayment({
          orderId: order.id,
          customerId: req.user.id,
          amount: totalAmount,
          currency: 'FCFA',
          paymentMethod,
          phoneNumber: phoneNumber || req.user.phone || null,
          description: `Commande ${orderNumber} - AfrikMode`
        });
      } catch (paymentError) {
        console.error('Erreur enregistrement paiement hors ligne:', paymentError);
        // Ne pas faire échouer la commande pour les paiements hors ligne
      }
    }

    // Envoyer l'email de confirmation (en arrière-plan)
    const orderData = {
      orderNumber: order.order_number,
      total: totalAmount,
      items: validatedItems.map(item => ({
        name: item.productName,
        quantity: item.quantity,
        price: item.totalPrice
      }))
    };

    emailService.sendOrderConfirmationEmail(
      req.user.email,
      req.user.firstName,
      orderData
    ).catch(error => {
      console.error('Erreur envoi email confirmation:', error);
    });

    // Envoyer notification push de confirmation (en arrière-plan)
    NotificationHelpers.sendOrderConfirmationNotification(
      {
        id: order.id,
        order_number: order.order_number,
        total_amount: totalAmount
      },
      {
        id: req.user.id,
        email: req.user.email,
        language: req.user.preferredLanguage || 'fr',
        tenant_id: req.user.tenantId
      }
    ).catch(error => {
      console.error('Erreur envoi notification commande:', error);
    });

    // Vérifier et activer les récompenses de parrainage (en arrière-plan)
    ReferralService.activateReferralRewards(order.id, req.user.id, totalAmount)
      .then(result => {
        if (result.success) {
          console.log(`✅ Récompenses de parrainage activées pour commande ${order.order_number}`);
        }
      })
      .catch(error => {
        console.error('Erreur activation récompenses parrainage:', error);
      });

    // Réponse
    const response = {
      success: true,
      message: 'Commande créée avec succès',
      data: {
        order: {
          id: order.id,
          orderNumber: order.order_number,
          status: order.status,
          totalAmount,
          currency: order.currency,
          paymentMethod: order.payment_method,
          paymentStatus: order.payment_status,
          createdAt: order.created_at
        },
        items: validatedItems.map(item => ({
          productName: item.productName,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.totalPrice
        })),
        summary: {
          subtotal,
          shippingCost,
          discountAmount,
          paymentFees,
          totalAmount
        }
      }
    };

    // Ajouter les informations de paiement si disponibles
    if (paymentResult) {
      response.data.payment = {
        transactionId: paymentResult.transactionId,
        paymentUrl: paymentResult.paymentUrl,
        message: paymentResult.message
      };
    }

    res.status(201).json(response);

  } catch (error) {
    // Rollback en cas d'erreur
    await trx.rollback();
    throw error;
  }
});

/**
 * Récupérer les commandes de l'utilisateur
 * GET /api/orders
 */
const getUserOrders = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 20,
    status,
    sortBy = 'created_at',
    sortOrder = 'desc'
  } = req.query;

  let query = db('orders')
    .select([
      'orders.id',
      'orders.order_number',
      'orders.status',
      'orders.payment_status',
      'orders.total_amount',
      'orders.currency',
      'orders.delivery_method',
      'orders.created_at',
      'orders.updated_at',
      'stores.name as store_name',
      'stores.slug as store_slug',
      'stores.logo_url as store_logo'
    ])
    .leftJoin('stores', 'orders.store_id', 'stores.id')
    .where('orders.customer_id', req.user.id);

  // Filtre par statut
  if (status) {
    query = query.where('orders.status', status);
  }

  // Tri
  const validSortFields = ['created_at', 'total_amount', 'status'];
  const sortField = validSortFields.includes(sortBy) ? `orders.${sortBy}` : 'orders.created_at';
  const order = sortOrder.toLowerCase() === 'asc' ? 'asc' : 'desc';
  
  query = query.orderBy(sortField, order);

  // Pagination
  const result = await paginate(query, page, limit);

  // Pour chaque commande, récupérer les articles avec les infos produit
  for (let order of result.data) {
    const items = await db('order_items')
      .select([
        'order_items.product_id',
        'order_items.product_name',
        'order_items.variant_name', 
        'order_items.quantity',
        'order_items.unit_price',
        'order_items.total_price',
        'order_items.status',
        'products.primary_image',
        'products.slug as product_slug'
      ])
      .leftJoin('products', 'order_items.product_id', 'products.id')
      .where('order_items.order_id', order.id);
    
    order.items = items;
  }

  res.json({
    success: true,
    data: result.data.map(order => ({
      id: order.id,
      orderNumber: order.order_number,
      status: order.status,
      paymentStatus: order.payment_status,
      totalAmount: parseFloat(order.total_amount),
      currency: order.currency,
      deliveryMethod: order.delivery_method,
      store: {
        name: order.store_name,
        slug: order.store_slug,
        logo: order.store_logo
      },
      items: order.items.map(item => ({
        productId: item.product_id,
        productName: item.product_name,
        productSlug: item.product_slug,
        imageUrl: item.primary_image,
        variantName: item.variant_name,
        quantity: item.quantity,
        unitPrice: parseFloat(item.unit_price),
        totalPrice: parseFloat(item.total_price),
        status: item.status
      })),
      createdAt: order.created_at,
      updatedAt: order.updated_at
    })),
    pagination: result.pagination
  });
});

/**
 * Récupérer une commande spécifique
 * GET /api/orders/:id
 */
const getOrderById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Requête principale pour récupérer la commande
  const order = await db('orders')
    .select([
      'orders.*',
      'stores.name as store_name',
      'stores.slug as store_slug',
      'stores.logo_url as store_logo',
      'stores.email as store_email',
      'stores.phone as store_phone'
    ])
    .leftJoin('stores', 'orders.store_id', 'stores.id')
    .where('orders.id', id)
    .first();

  if (!order) {
    throw commonErrors.notFound('Commande');
  }

  // Vérifier les permissions
  const isOwner = order.customer_id === req.user.id;
  const isStoreOwner = req.user.role === 'vendor' && await db('stores')
    .where({ id: order.store_id, owner_id: req.user.id })
    .first();
  const isAdmin = ['admin'].includes(req.user.role);

  if (!isOwner && !isStoreOwner && !isAdmin) {
    throw commonErrors.forbidden('Accès non autorisé à cette commande');
  }

  // Récupérer les articles de la commande avec les images des produits
  const items = await db('order_items')
    .select([
      'order_items.id',
      'order_items.product_id',
      'order_items.product_name',
      'order_items.product_sku',
      'order_items.variant_name',
      'order_items.variant_attributes',
      'order_items.quantity',
      'order_items.unit_price',
      'order_items.total_price',
      'order_items.discount_amount',
      'order_items.customization_details',
      'order_items.status',
      'order_items.tracking_number',
      'order_items.shipped_at',
      'order_items.delivered_at',
      'products.primary_image',
      'products.slug as product_slug'
    ])
    .leftJoin('products', 'order_items.product_id', 'products.id')
    .where('order_items.order_id', order.id);

  // Récupérer l'historique de paiement
  const payments = await db('payments')
    .select([
      'id',
      'payment_reference',
      'payment_method',
      'status',
      'amount',
      'currency',
      'phone_number',
      'operator',
      'initiated_at',
      'completed_at',
      'failure_reason'
    ])
    .where('order_id', order.id)
    .orderBy('initiated_at', 'desc');

  // Formater la réponse
  const formattedOrder = {
    id: order.id,
    orderNumber: order.order_number,
    status: order.status,
    paymentStatus: order.payment_status,
    paymentMethod: order.payment_method,
    
    // Montants
    subtotal: parseFloat(order.subtotal),
    shippingCost: parseFloat(order.shipping_cost),
    taxAmount: parseFloat(order.tax_amount) || 0,
    discountAmount: parseFloat(order.discount_amount) || 0,
    totalAmount: parseFloat(order.total_amount),
    currency: order.currency,
    
    // Coupon
    couponCode: order.coupon_code,
    
    // Adresses
    deliveryAddress: order.delivery_address,
    billingAddress: order.billing_address,
    
    // Livraison
    deliveryMethod: order.delivery_method,
    deliveryNotes: order.delivery_notes,
    estimatedDeliveryDate: order.estimated_delivery_date,
    actualDeliveryDate: order.actual_delivery_date,
    
    // Suivi
    trackingNumber: order.tracking_number,
    trackingUrl: order.tracking_url,
    carrier: order.carrier,
    customCarrierName: order.custom_carrier_name,
    customCarrierPhone: order.custom_carrier_phone,
    customCarrierEmail: order.custom_carrier_email,
    
    // Contact
    customerPhone: order.customer_phone,
    customerEmail: order.customer_email,
    customerName: order.customer_name,
    
    // Notes
    customerNotes: order.customer_notes,
    adminNotes: order.admin_notes,
    
    // Boutique
    store: {
      id: order.store_id,
      name: order.store_name,
      slug: order.store_slug,
      logo: order.store_logo,
      email: order.store_email,
      phone: order.store_phone
    },
    
    // Articles
    items: items.map(item => ({
      id: item.id,
      productId: item.product_id,
      productName: item.product_name,
      productSku: item.product_sku,
      productSlug: item.product_slug,
      imageUrl: item.primary_image,
      variantName: item.variant_name,
      variantAttributes: item.variant_attributes,
      quantity: item.quantity,
      unitPrice: parseFloat(item.unit_price),
      totalPrice: parseFloat(item.total_price),
      discountAmount: parseFloat(item.discount_amount) || 0,
      customization: item.customization_details,
      status: item.status,
      tracking: {
        number: item.tracking_number,
        shippedAt: item.shipped_at,
        deliveredAt: item.delivered_at
      }
    })),
    
    // Paiements
    payments: payments.map(payment => ({
      id: payment.id,
      reference: payment.payment_reference,
      method: payment.payment_method,
      status: payment.status,
      amount: parseFloat(payment.amount),
      currency: payment.currency,
      phoneNumber: payment.phone_number,
      operator: payment.operator,
      initiatedAt: payment.initiated_at,
      completedAt: payment.completed_at,
      failureReason: payment.failure_reason
    })),
    
    // Dates
    createdAt: order.created_at,
    updatedAt: order.updated_at,
    paymentDate: order.payment_date,
    confirmedAt: order.confirmed_at,
    autoConfirmed: order.auto_confirmed
  };

  res.json({
    success: true,
    data: formattedOrder
  });
});

/**
 * Annuler une commande
 * POST /api/orders/:id/cancel
 */
const cancelOrder = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { reason } = req.body;

  const order = await db('orders')
    .where({ id })
    .first();

  if (!order) {
    throw commonErrors.notFound('Commande');
  }

  // Vérifier les permissions
  const isOwner = order.customer_id === req.user.id;
  const isStoreOwner = req.user.role === 'vendor' && await db('stores')
    .where({ id: order.store_id, owner_id: req.user.id })
    .first();
  const isAdmin = ['admin'].includes(req.user.role);

  if (!isOwner && !isStoreOwner && !isAdmin) {
    throw commonErrors.forbidden('Vous ne pouvez pas annuler cette commande');
  }

  // Vérifier que la commande peut être annulée
  const cancellableStatuses = ['pending', 'paid', 'confirmed'];
  if (!cancellableStatuses.includes(order.status)) {
    throw commonErrors.badRequest(`Impossible d'annuler une commande avec le statut: ${order.status}`);
  }

  const trx = await db.transaction();

  try {
    // Mettre à jour le statut de la commande
    await trx('orders')
      .where({ id })
      .update({
        status: 'cancelled',
        admin_notes: reason || 'Commande annulée',
        updated_at: trx.fn.now(),
        updated_by: req.user.id
      });

    // Restaurer le stock décrémenté à la commande
    const orderItems = await trx('order_items')
      .select(['product_id', 'quantity'])
      .where({ order_id: id });

    for (const item of orderItems) {
      await trx('products')
        .where({ id: item.product_id })
        .increment('stock_quantity', item.quantity);
    }

    // Marquer les articles comme annulés
    await trx('order_items')
      .where({ order_id: id })
      .update({ status: 'cancelled' });

    // Statut de paiement cohérent avec l'annulation :
    // payée -> remboursée, non payée -> échec (jamais « en attente » sur une commande annulée)
    if (order.payment_status === 'paid') {
      await trx('orders')
        .where({ id })
        .update({ payment_status: 'refunded' });
      
      // TODO: Initier le processus de remboursement automatique
      console.log(`Remboursement à initier pour la commande ${order.order_number}`);
    } else if (order.payment_status === 'pending') {
      await trx('orders')
        .where({ id })
        .update({ payment_status: 'failed' });

      // Marquer les paiements en attente comme annulés
      await trx('payments')
        .where({ order_id: id, status: 'pending' })
        .update({
          status: 'cancelled',
          failure_reason: reason || 'Commande annulée',
          updated_at: trx.fn.now()
        });
    }

    await trx.commit();

    res.json({
      success: true,
      message: 'Commande annulée avec succès'
    });

  } catch (error) {
    await trx.rollback();
    throw error;
  }
});

/**
 * Mettre à jour le statut d'une commande (vendeur/admin)
 * PUT /api/orders/:id/status
 */
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, trackingNumber, carrier, notes } = req.body;

  if (!status) {
    throw commonErrors.badRequest('Statut requis');
  }

  const validStatuses = ['confirmed', 'processing', 'shipped', 'delivered'];
  if (!validStatuses.includes(status)) {
    throw commonErrors.badRequest('Statut invalide');
  }

  const order = await db('orders')
    .where({ id })
    .first();

  if (!order) {
    throw commonErrors.notFound('Commande');
  }

  // Machine à états : vérifier que la transition est autorisée
  const allowedNextStatuses = ORDER_STATUS_TRANSITIONS[order.status] || [];
  if (!allowedNextStatuses.includes(status)) {
    throw commonErrors.badRequest(
      `Transition de statut non autorisée: « ${order.status} » → « ${status} »`
    );
  }

  // Vérifier les permissions (vendeur de la boutique ou admin)
  const isStoreOwner = req.user.role === 'vendor' && await db('stores')
    .where({ id: order.store_id, owner_id: req.user.id })
    .first();
  const isAdmin = ['admin'].includes(req.user.role);

  if (!isStoreOwner && !isAdmin) {
    throw commonErrors.forbidden('Accès non autorisé');
  }

  const updateData = {
    status,
    updated_at: db.fn.now(),
    updated_by: req.user.id
  };

  if (trackingNumber) {
    updateData.tracking_number = trackingNumber;
  }

  if (carrier) {
    updateData.carrier = carrier;
  }

  if (notes) {
    updateData.admin_notes = notes;
  }

  // Mettre à jour automatiquement certains champs selon le statut
  if (status === 'delivered') {
    updateData.actual_delivery_date = db.fn.now();
    
    // Mettre à jour les statistiques de la boutique
    await db('stores')
      .where({ id: order.store_id })
      .increment('total_orders', 1)
      .increment('total_revenue', order.total_amount);

    // Comptabiliser les ventes (le stock a déjà été décrémenté à la commande)
    const orderItems = await db('order_items')
      .select(['product_id', 'quantity', 'total_price'])
      .where({ order_id: id });

    for (const item of orderItems) {
      await db('products')
        .where({ id: item.product_id })
        .increment('sales_count', item.quantity)
        .increment('total_revenue', item.total_price);
    }
  }

  await db('orders')
    .where({ id })
    .update(updateData);

  // Mettre à jour le statut des articles
  await db('order_items')
    .where({ order_id: id })
    .update({ status });

  // Récupérer les données utilisateur pour la notification
  const userData = await db('users')
    .where({ id: order.customer_id })
    .select(['id', 'email', 'first_name', 'preferred_language', 'tenant_id'])
    .first();

  // Envoyer notification de mise à jour de statut (en arrière-plan)
  if (userData) {
    NotificationHelpers.sendOrderStatusUpdateNotification(
      {
        id: order.id,
        order_number: order.order_number
      },
      {
        id: userData.id,
        email: userData.email,
        language: userData.preferred_language || 'fr',
        tenant_id: userData.tenant_id
      },
      status
    ).catch(error => {
      console.error('Erreur envoi notification statut commande:', error);
    });

    // Envoyer email de changement de statut
    const trackingInfo = {
      trackingNumber: trackingNumber || order.tracking_number,
      carrier: carrier || order.carrier,
      estimatedDelivery: order.estimated_delivery_date
    };

    emailService.sendOrderStatusUpdateEmail(
      userData.email,
      userData.first_name,
      order.order_number,
      status,
      trackingInfo
    ).catch(error => {
      console.error('Erreur envoi email changement statut:', error);
    });

    // Envoyer demande d'avis si la commande est livrée
    if (status === 'delivered') {
      NotificationHelpers.sendReviewRequestNotification(
        {
          id: order.id,
          order_number: order.order_number
        },
        {
          id: userData.id,
          email: userData.email,
          language: userData.preferred_language || 'fr',
          tenant_id: userData.tenant_id
        }
      ).catch(error => {
        console.error('Erreur envoi demande avis:', error);
      });
    }
  }

  res.json({
    success: true,
    message: `Commande mise à jour: ${status}`,
    data: { 
      status,
      trackingNumber,
      carrier
    }
  });
});

/**
 * Confirmer la réception de la commande par le client
 * POST /api/orders/:id/confirm-delivery
 */
const confirmDelivery = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { notes } = req.body;
  const userId = req.user.id;

  // Récupérer la commande
  const order = await db('orders')
    .where({ id })
    .first();

  if (!order) {
    throw commonErrors.notFound('Commande introuvable');
  }

  // Vérifier que c'est bien le client de la commande
  if (order.customer_id !== userId) {
    throw commonErrors.forbidden('Vous ne pouvez confirmer que vos propres commandes');
  }

  // Vérifier le statut de la commande - permettre confirmation pour les commandes expédiées, en transit ou livrées
  if (!['shipped', 'in_transit', 'out_for_delivery', 'delivered'].includes(order.status)) {
    throw commonErrors.badRequest('Seules les commandes expédiées ou livrées peuvent être confirmées');
  }

  if (order.confirmed_at) {
    throw commonErrors.badRequest('Cette commande a déjà été confirmée');
  }

  // Démarrer une transaction
  const trx = await db.transaction();

  try {
    // Mettre à jour la commande
    await trx('orders')
      .where({ id })
      .update({
        confirmed_at: trx.fn.now(),
        confirmed_by: userId,
        delivery_confirmation_notes: notes || null,
        auto_confirmed: false,
        status: 'delivered', // Passer au statut livré si pas déjà
        updated_at: trx.fn.now()
      });

    // Si paiement à la livraison, mettre à jour le statut du paiement
    if (order.payment_method === 'cash_on_delivery') {
      await trx('orders')
        .where({ id })
        .update({
          payment_status: 'paid',
          payment_date: trx.fn.now()
        });

      // Mettre à jour aussi dans la table payments si elle existe
      await trx('payments')
        .where({ order_id: id })
        .update({
          status: 'completed',
          completed_at: trx.fn.now()
        });
    }

    // Traiter le paiement au vendeur
    const vendorPayoutService = require('../services/vendorPayoutService');
    const payoutResult = await vendorPayoutService.processVendorPayout(id, userId, trx);

    // Confirmer la transaction
    await trx.commit();

    // Envoyer notification de confirmation
    NotificationHelpers.sendDeliveryConfirmationNotification(
      order.customer_id,
      {
        order_number: order.order_number,
        confirmed_at: new Date()
      }
    ).catch(error => {
      console.error('Erreur envoi notification confirmation:', error);
    });

    res.json({
      success: true,
      message: 'Livraison confirmée avec succès',
      data: {
        orderId: id,
        orderNumber: order.order_number,
        confirmedAt: new Date(),
        vendorPayout: {
          amount: payoutResult.vendorAmount,
          commission: payoutResult.platformCommission,
          transactionId: payoutResult.transactionId
        }
      }
    });

  } catch (error) {
    await trx.rollback();
    console.error('Erreur confirmation livraison:', error);
    throw error;
  }
});

/**
 * Télécharger la facture d'une commande
 * GET /api/orders/:id/invoice
 */
const downloadInvoice = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  // Récupérer la commande avec les détails
  const order = await db('orders')
    .select([
      'orders.*',
      'u.first_name as customer_first_name',
      'u.last_name as customer_last_name',
      'u.email as customer_email',
      's.name as store_name',
      's.email as store_email'
    ])
    .leftJoin('users as u', 'orders.customer_id', 'u.id')
    .leftJoin('stores as s', 'orders.store_id', 's.id')
    .where({ 'orders.id': id })
    .whereNull('orders.deleted_at')
    .first();

  if (!order) {
    throw commonErrors.notFound('Commande introuvable');
  }

  // Vérifier les permissions
  const isOwner = order.customer_id === userId;
  const isStoreOwner = req.user.role === 'vendor' && await db('stores')
    .where({ id: order.store_id, owner_id: userId })
    .first();
  const isAdmin = ['admin'].includes(req.user.role);

  if (!isOwner && !isStoreOwner && !isAdmin) {
    throw commonErrors.forbidden('Accès non autorisé');
  }

  // Vérifier que la commande est payée
  if (order.payment_status !== 'paid') {
    throw commonErrors.badRequest('La facture n\'est disponible que pour les commandes payées');
  }

  // Récupérer les articles de la commande
  const orderItems = await db('order_items')
    .select([
      'order_items.*',
      'p.name as product_name',
      'p.sku as product_sku'
    ])
    .leftJoin('products as p', 'order_items.product_id', 'p.id')
    .where({ order_id: id });

  // Générer le PDF de la facture
  const PDFDocument = require('pdfkit');
  const doc = new PDFDocument({ margin: 50 });

  // Formatage sûr des montants (colonnes numeric renvoyées en chaînes par PostgreSQL)
  const fmt = (v) => Number(v || 0).toLocaleString('fr-FR');

  // Générer le PDF en mémoire (le streaming direct est tronqué par le middleware de compression)
  const pdfChunks = [];
  doc.on('data', (chunk) => pdfChunks.push(chunk));
  const pdfDone = new Promise((resolve, reject) => {
    doc.on('end', resolve);
    doc.on('error', reject);
  });

  // En-tête de la facture
  doc.fontSize(20).text('FACTURE', { align: 'center' });
  doc.moveDown();
  doc.fontSize(10).text(`N° ${order.order_number}`, { align: 'center' });
  doc.text(`Date: ${new Date(order.created_at).toLocaleDateString('fr-FR')}`, { align: 'center' });
  doc.moveDown(2);

  // Informations plateforme
  doc.fontSize(12).text('AfrikMode', { bold: true });
  doc.fontSize(10).text('Plateforme de commerce électronique');
  doc.text('Email: contact@afrikmode.com');
  doc.moveDown();

  // Informations client
  doc.fontSize(12).text('Facturé à:', { bold: true });
  doc.fontSize(10).text(`${order.customer_first_name} ${order.customer_last_name}`);
  doc.text(`Email: ${order.customer_email}`);
  if (order.delivery_address) {
    const address = typeof order.delivery_address === 'string' 
      ? JSON.parse(order.delivery_address) 
      : order.delivery_address;
    doc.text(`Adresse: ${address.address_line_1 || ''}`);
    if (address.city) doc.text(`${address.city}, ${address.postal_code || ''}`);
    if (address.country) doc.text(address.country);
  }
  doc.moveDown(2);

  // Tableau des articles
  doc.fontSize(12).text('Articles', { bold: true });
  doc.moveDown(0.5);

  // En-têtes du tableau
  const tableTop = doc.y;
  const itemX = 50;
  const qtyX = 300;
  const priceX = 370;
  const totalX = 470;

  doc.fontSize(10).text('Article', itemX, tableTop, { bold: true });
  doc.text('Qté', qtyX, tableTop);
  doc.text('Prix unit.', priceX, tableTop);
  doc.text('Total', totalX, tableTop);
  
  doc.moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();

  let currentY = tableTop + 25;
  
  orderItems.forEach(item => {
    doc.fontSize(9);
    doc.text(item.product_name || 'Produit', itemX, currentY, { width: 240 });
    doc.text(String(item.quantity || 0), qtyX, currentY);
    doc.text(`${fmt(item.unit_price)} FCFA`, priceX, currentY);
    doc.text(`${fmt(item.total_price)} FCFA`, totalX, currentY);
    currentY += 25;
  });

  doc.moveTo(50, currentY).lineTo(550, currentY).stroke();
  currentY += 10;

  // Totaux
  doc.fontSize(10);
  doc.text('Sous-total:', priceX, currentY);
  doc.text(`${fmt(order.subtotal !== undefined ? order.subtotal : order.subtotal_amount)} FCFA`, totalX, currentY);
  currentY += 20;

  if (Number(order.shipping_cost) > 0) {
    doc.text('Frais de livraison:', priceX, currentY);
    doc.text(`${fmt(order.shipping_cost)} FCFA`, totalX, currentY);
    currentY += 20;
  }

  if (Number(order.discount_amount) > 0) {
    doc.text('Réduction:', priceX, currentY);
    doc.text(`-${fmt(order.discount_amount)} FCFA`, totalX, currentY);
    currentY += 20;
  }

  doc.moveTo(370, currentY).lineTo(550, currentY).stroke();
  currentY += 10;

  doc.fontSize(12).text('TOTAL:', priceX, currentY, { bold: true });
  doc.text(`${fmt(order.total_amount)} FCFA`, totalX, currentY, { bold: true });

  currentY += 40;

  // Informations de paiement
  doc.fontSize(10);
  doc.text(`Méthode de paiement: ${order.payment_method}`, itemX, currentY);
  doc.text(`Statut: Payé le ${new Date(order.paid_at || order.created_at).toLocaleDateString('fr-FR')}`, itemX, currentY + 15);

  // Pied de page
  doc.fontSize(8).text('Merci pour votre achat sur AfrikMode !', 50, 700, { align: 'center' });

  // Finaliser le PDF puis l'envoyer d'un bloc
  doc.end();
  await pdfDone;
  const pdfBuffer = Buffer.concat(pdfChunks);

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=facture-${order.order_number}.pdf`);
  res.setHeader('Content-Length', pdfBuffer.length);
  res.setHeader('Cache-Control', 'no-transform');
  res.end(pdfBuffer);
});

/**
 * Récupérer les informations de suivi d'une commande
 * GET /api/orders/:id/tracking
 */
const getOrderTracking = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Récupérer la commande
  const order = await db('orders')
    .select([
      'id',
      'order_number',
      'customer_id',
      'store_id',
      'status',
      'tracking_number',
      'tracking_url',
      'carrier',
      'estimated_delivery_date',
      'actual_delivery_date',
      'created_at',
      'updated_at'
    ])
    .where({ id })
    .whereNull('deleted_at')
    .first();

  if (!order) {
    throw commonErrors.notFound('Commande');
  }

  // Vérifier les permissions
  const isOwner = order.customer_id === req.user.id;
  const isStoreOwner = req.user.role === 'vendor' && await db('stores')
    .where({ id: order.store_id, owner_id: req.user.id })
    .first();
  const isAdmin = ['admin'].includes(req.user.role);

  if (!isOwner && !isStoreOwner && !isAdmin) {
    throw commonErrors.forbidden('Accès non autorisé à cette commande');
  }

  // Récupérer l'historique de statuts depuis order_status_history
  const statusHistory = await db('order_status_history')
    .select([
      'old_status',
      'new_status',
      'notes',
      'changed_by',
      'created_at'
    ])
    .where('order_id', id)
    .orderBy('created_at', 'asc');

  // Construire la timeline de suivi
  const trackingUpdates = statusHistory.map(history => ({
    status: history.new_status,
    date: history.created_at,
    notes: history.notes,
    location: null // Peut être étendu avec des données de géolocalisation
  }));

  // Ajouter la date de création de la commande
  trackingUpdates.unshift({
    status: 'pending',
    date: order.created_at,
    notes: 'Commande passée',
    location: null
  });

  res.json({
    success: true,
    data: {
      orderNumber: order.order_number,
      currentStatus: order.status,
      trackingNumber: order.tracking_number,
      trackingUrl: order.tracking_url,
      carrier: order.carrier,
      estimatedDelivery: order.estimated_delivery_date,
      actualDelivery: order.actual_delivery_date,
      updates: trackingUpdates
    }
  });
});

/**
 * Récupérer l'historique de statuts d'une commande
 * GET /api/orders/:id/status-history
 */
const getOrderStatusHistory = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Vérifier que la commande existe et que l'utilisateur a accès
  const order = await db('orders')
    .select(['id', 'customer_id', 'store_id'])
    .where({ id })
    .whereNull('deleted_at')
    .first();

  if (!order) {
    throw commonErrors.notFound('Commande');
  }

  // Vérifier les permissions
  const isOwner = order.customer_id === req.user.id;
  const isStoreOwner = req.user.role === 'vendor' && await db('stores')
    .where({ id: order.store_id, owner_id: req.user.id })
    .first();
  const isAdmin = ['admin'].includes(req.user.role);

  if (!isOwner && !isStoreOwner && !isAdmin) {
    throw commonErrors.forbidden('Accès non autorisé à cette commande');
  }

  // Récupérer l'historique
  const history = await db('order_status_history')
    .select([
      'id',
      'old_status',
      'new_status',
      'notes',
      'created_at',
      'changed_by'
    ])
    .leftJoin('users', 'order_status_history.changed_by', 'users.id')
    .select(db.raw('users.first_name || \' \' || users.last_name as changed_by_name'))
    .where('order_status_history.order_id', id)
    .orderBy('order_status_history.created_at', 'desc');

  res.json({
    success: true,
    data: history.map(h => ({
      id: h.id,
      oldStatus: h.old_status,
      newStatus: h.new_status,
      notes: h.notes,
      changedBy: h.changed_by_name || 'Système',
      changedAt: h.created_at
    }))
  });
});

/**
 * Récupérer toutes les commandes (Admin)
 * GET /api/orders/admin/all
 */
const getAllOrders = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 20,
    status,
    payment_status,
    search,
    date_from,
    date_to,
    sortBy = 'created_at',
    sortOrder = 'desc'
  } = req.query;

  let query = db('orders')
    .select([
      'orders.id',
      'orders.order_number',
      'orders.status',
      'orders.payment_status',
      'orders.payment_method',
      'orders.subtotal',
      'orders.shipping_cost',
      'orders.tax_amount',
      'orders.discount_amount',
      'orders.total_amount',
      'orders.currency',
      'orders.delivery_method',
      'orders.delivery_address',
      'orders.customer_phone',
      'orders.customer_notes',
      'orders.tracking_number',
      'orders.estimated_delivery_date',
      'orders.delivered_at',
      'orders.admin_notes',
      'orders.created_at',
      'orders.updated_at',
      'stores.id as store_id',
      'stores.name as store_name',
      'stores.slug as store_slug',
      'stores.logo_url as store_logo',
      'customers.id as customer_id',
      'customers.first_name as customer_first_name',
      'customers.last_name as customer_last_name',
      'customers.email as customer_email',
      'customers.phone as customer_phone'
    ])
    .leftJoin('stores', 'orders.store_id', 'stores.id')
    .leftJoin('users as customers', 'orders.customer_id', 'customers.id');

  // Filtre par statut
  if (status) {
    query = query.where('orders.status', status);
  }

  // Filtre par statut de paiement
  if (payment_status) {
    query = query.where('orders.payment_status', payment_status);
  }

  // Recherche
  if (search) {
    query = query.where(function() {
      this.where('orders.order_number', 'ilike', `%${search}%`)
        .orWhere('customers.first_name', 'ilike', `%${search}%`)
        .orWhere('customers.last_name', 'ilike', `%${search}%`)
        .orWhere('customers.email', 'ilike', `%${search}%`)
        .orWhere('stores.name', 'ilike', `%${search}%`);
    });
  }

  // Filtre par date
  if (date_from) {
    query = query.where('orders.created_at', '>=', date_from);
  }
  if (date_to) {
    query = query.where('orders.created_at', '<=', date_to);
  }

  // Tri
  const validSortFields = ['created_at', 'total_amount', 'status', 'order_number'];
  const sortField = validSortFields.includes(sortBy) ? `orders.${sortBy}` : 'orders.created_at';
  const order = sortOrder.toLowerCase() === 'asc' ? 'asc' : 'desc';
  
  query = query.orderBy(sortField, order);

  // Pagination
  const result = await paginate(query, page, limit);

  // Pour chaque commande, récupérer les articles
  for (let order of result.data) {
    const items = await db('order_items')
      .select([
        'order_items.product_id',
        'order_items.product_name',
        'order_items.variant_name',
        'order_items.quantity',
        'order_items.unit_price',
        'order_items.total_price',
        'order_items.status',
        'products.primary_image',
        'products.slug as product_slug',
        'products.sku'
      ])
      .leftJoin('products', 'order_items.product_id', 'products.id')
      .where('order_items.order_id', order.id);
    
    order.items = items;
  }

  // Calculer les statistiques
  const statsQuery = await db('orders')
    .select([
      db.raw('COUNT(*) as total'),
      db.raw(`SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending`),
      db.raw(`SUM(CASE WHEN status = 'confirmed' THEN 1 ELSE 0 END) as confirmed`),
      db.raw(`SUM(CASE WHEN status = 'processing' THEN 1 ELSE 0 END) as processing`),
      db.raw(`SUM(CASE WHEN status = 'shipped' THEN 1 ELSE 0 END) as shipped`),
      db.raw(`SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) as delivered`),
      db.raw(`SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) as cancelled`),
      db.raw('SUM(total_amount) as total_revenue'),
      db.raw('AVG(total_amount) as average_order_value'),
      db.raw('SUM((SELECT SUM(quantity) FROM order_items WHERE order_items.order_id = orders.id)) as total_items')
    ])
    .first();

  res.json({
    success: true,
    data: result.data.map(order => ({
      id: order.id,
      orderNumber: order.order_number,
      status: order.status,
      paymentStatus: order.payment_status,
      paymentMethod: order.payment_method,
      subtotal: parseFloat(order.subtotal),
      shippingCost: parseFloat(order.shipping_cost || 0),
      taxAmount: parseFloat(order.tax_amount || 0),
      discountAmount: parseFloat(order.discount_amount || 0),
      totalAmount: parseFloat(order.total_amount),
      currency: order.currency,
      deliveryMethod: order.delivery_method,
      deliveryAddress: order.delivery_address,
      phoneNumber: order.customer_phone,
      customerNotes: order.customer_notes,
      trackingNumber: order.tracking_number,
      estimatedDeliveryDate: order.estimated_delivery_date,
      deliveredAt: order.delivered_at,
      cancelledAt: order.status === 'cancelled' ? order.updated_at : null,
      cancellationReason: order.status === 'cancelled' ? order.admin_notes : null,
      store: {
        id: order.store_id,
        name: order.store_name,
        slug: order.store_slug,
        logo: order.store_logo ? getImageUrl(order.store_logo) : null
      },
      customer: {
        id: order.customer_id,
        firstName: order.customer_first_name,
        lastName: order.customer_last_name,
        email: order.customer_email,
        phone: order.customer_phone
      },
      items: order.items.map(item => ({
        productId: item.product_id,
        productName: item.product_name,
        productSlug: item.product_slug,
        sku: item.sku,
        imageUrl: item.primary_image ? getImageUrl(item.primary_image) : null,
        variantName: item.variant_name,
        quantity: item.quantity,
        unitPrice: parseFloat(item.unit_price),
        totalPrice: parseFloat(item.total_price),
        status: item.status
      })),
      createdAt: order.created_at,
      updatedAt: order.updated_at
    })),
    pagination: result.pagination,
    stats: {
      total: parseInt(statsQuery.total) || 0,
      pending: parseInt(statsQuery.pending) || 0,
      confirmed: parseInt(statsQuery.confirmed) || 0,
      processing: parseInt(statsQuery.processing) || 0,
      shipped: parseInt(statsQuery.shipped) || 0,
      delivered: parseInt(statsQuery.delivered) || 0,
      cancelled: parseInt(statsQuery.cancelled) || 0,
      totalRevenue: parseFloat(statsQuery.total_revenue) || 0,
      averageOrderValue: parseFloat(statsQuery.average_order_value) || 0,
      totalItems: parseInt(statsQuery.total_items) || 0
    }
  });
});

/**
 * Supprimer une commande
 * DELETE /api/orders/:id
 */
const deleteOrder = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  const userRole = req.user.role;

  // Récupérer la commande
  const order = await db('orders')
    .where({ id })
    .first();

  if (!order) {
    throw commonErrors.notFound('Commande introuvable');
  }

  // Vérifier les permissions (propriétaire ou admin)
  const isOwner = order.customer_id === userId;
  const isAdmin = ['admin'].includes(userRole);

  if (!isOwner && !isAdmin) {
    throw commonErrors.forbidden('Vous n\'avez pas la permission de supprimer cette commande');
  }

  // Autoriser la suppression uniquement pour les commandes livrées ou annulées
  const allowedStatuses = ['delivered', 'cancelled'];
  if (!allowedStatuses.includes(order.status)) {
    throw commonErrors.badRequest('Seules les commandes livrées ou annulées peuvent être supprimées. Veuillez d\'abord annuler cette commande si vous souhaitez la supprimer.');
  }

  // Supprimer dans l'ordre pour respecter les contraintes de clés étrangères
  
  // 1. Supprimer les avis liés à cette commande (mettre order_id à NULL au lieu de supprimer)
  await db('product_reviews')
    .where({ order_id: id })
    .update({ order_id: null, verified_purchase: false });

  // 2. Supprimer les paiements associés
  await db('payments')
    .where({ order_id: id })
    .del();

  // 3. Supprimer les items de la commande
  await db('order_items')
    .where({ order_id: id })
    .del();

  // 4. Supprimer la commande elle-même
  await db('orders')
    .where({ id })
    .del();

  console.log(`✅ Commande ${order.order_number} supprimée par ${userId}`);

  res.json({
    success: true,
    message: 'Commande supprimée avec succès'
  });
});

module.exports = {
  createOrder,
  getShippingOptions,
  getUserOrders,
  getAllOrders,
  getOrderById,
  cancelOrder,
  updateOrderStatus,
  confirmDelivery,
  getOrderTracking,
  getOrderStatusHistory,
  downloadInvoice,
  deleteOrder
};