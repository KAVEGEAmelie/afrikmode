/**
 * VENDOR NOTIFICATION SERVICE
 * Gestion complète des notifications pour les vendeurs
 */

const db = require('../config/database');
const emailService = require('./emailService');

// Types de notifications
const NOTIFICATION_TYPES = {
  ORDER: 'order',
  PRODUCT: 'product',
  PAYMENT: 'payment',
  REVIEW: 'review',
  MESSAGE: 'message',
  SYSTEM: 'system',
  STOCK: 'stock',
  PERFORMANCE: 'performance'
};

// Priorités
const PRIORITIES = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent'
};

/**
 * Créer une notification
 */
const createNotification = async ({
  vendorId,
  storeId = null,
  type,
  title,
  message,
  data = null,
  resourceType = null,
  resourceId = null,
  actionUrl = null,
  priority = PRIORITIES.MEDIUM,
  sendEmail = false,
  sendPush = false,
  sendSms = false,
  expiresAt = null
}) => {
  try {
    const notification = await db('vendor_notifications')
      .insert({
        vendor_id: vendorId,
        store_id: storeId,
        type,
        title,
        message,
        data: data ? JSON.stringify(data) : null,
        resource_type: resourceType,
        resource_id: resourceId,
        action_url: actionUrl,
        priority,
        sent_email: sendEmail,
        sent_push: sendPush,
        sent_sms: sendSms,
        expires_at: expiresAt
      })
      .returning('*');

    // Envoyer email si demandé
    if (sendEmail) {
      await sendEmailNotification(vendorId, notification[0]);
    }

    // TODO: Envoyer push notification si demandé
    if (sendPush) {
      // await sendPushNotification(vendorId, notification[0]);
    }

    // TODO: Envoyer SMS si demandé
    if (sendSms) {
      // await sendSmsNotification(vendorId, notification[0]);
    }

    // Émettre événement WebSocket pour notification temps réel
    try {
      const VendorNotificationSocketService = require('./vendorNotificationSocketService');
      // Le service est initialisé dans server.js, on accède à l'instance globale
      const io = require('../server').io;
      if (io && io.vendorNotificationSocket) {
        io.vendorNotificationSocket.sendNotificationToVendor(vendorId, notification[0]);
      }
    } catch (error) {
      console.log('WebSocket not available, notification will still be stored');
    }

    return notification[0];
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
};

/**
 * Créer une notification de nouvelle commande
 */
const notifyNewOrder = async (vendorId, storeId, orderId, orderData) => {
  return createNotification({
    vendorId,
    storeId,
    type: NOTIFICATION_TYPES.ORDER,
    title: 'Nouvelle commande reçue',
    message: `Commande #${orderData.order_number} - ${orderData.total} FCFA`,
    data: orderData,
    resourceType: 'order',
    resourceId: orderId,
    actionUrl: `/vendor/orders/${orderId}`,
    priority: PRIORITIES.HIGH,
    sendEmail: true,
    sendPush: true
  });
};

/**
 * Créer une notification de paiement reçu
 */
const notifyPaymentReceived = async (vendorId, storeId, paymentData) => {
  return createNotification({
    vendorId,
    storeId,
    type: NOTIFICATION_TYPES.PAYMENT,
    title: 'Paiement reçu',
    message: `Paiement de ${paymentData.amount} FCFA reçu`,
    data: paymentData,
    resourceType: 'payment',
    resourceId: paymentData.id,
    actionUrl: `/vendor/finances`,
    priority: PRIORITIES.MEDIUM,
    sendEmail: true
  });
};

/**
 * Créer une notification de stock faible
 */
const notifyLowStock = async (vendorId, storeId, productData) => {
  return createNotification({
    vendorId,
    storeId,
    type: NOTIFICATION_TYPES.STOCK,
    title: 'Stock faible',
    message: `${productData.name} - Stock: ${productData.stock_quantity} unités`,
    data: productData,
    resourceType: 'product',
    resourceId: productData.id,
    actionUrl: `/vendor/products/${productData.id}`,
    priority: PRIORITIES.MEDIUM,
    sendEmail: false
  });
};

/**
 * Créer une notification de nouvel avis
 */
const notifyNewReview = async (vendorId, storeId, reviewData) => {
  const priority = reviewData.rating <= 2 ? PRIORITIES.HIGH : PRIORITIES.MEDIUM;

  return createNotification({
    vendorId,
    storeId,
    type: NOTIFICATION_TYPES.REVIEW,
    title: 'Nouvel avis client',
    message: `${reviewData.rating}⭐ sur ${reviewData.product_name}`,
    data: reviewData,
    resourceType: 'review',
    resourceId: reviewData.id,
    actionUrl: `/vendor/reviews`,
    priority,
    sendEmail: true
  });
};

/**
 * Créer une notification de nouveau message
 */
const notifyNewMessage = async (vendorId, storeId, messageData) => {
  return createNotification({
    vendorId,
    storeId,
    type: NOTIFICATION_TYPES.MESSAGE,
    title: 'Nouveau message client',
    message: `Message de ${messageData.customer_name}`,
    data: messageData,
    resourceType: 'message',
    resourceId: messageData.id,
    actionUrl: `/vendor/messages/${messageData.conversation_id}`,
    priority: PRIORITIES.MEDIUM,
    sendEmail: false,
    sendPush: true
  });
};

/**
 * Créer une notification système
 */
const notifySystem = async (vendorId, title, message, data = null, priority = PRIORITIES.MEDIUM) => {
  return createNotification({
    vendorId,
    type: NOTIFICATION_TYPES.SYSTEM,
    title,
    message,
    data,
    priority,
    sendEmail: priority === PRIORITIES.URGENT
  });
};

/**
 * Créer une notification de performance
 */
const notifyPerformance = async (vendorId, storeId, performanceData) => {
  return createNotification({
    vendorId,
    storeId,
    type: NOTIFICATION_TYPES.PERFORMANCE,
    title: performanceData.title,
    message: performanceData.message,
    data: performanceData,
    priority: PRIORITIES.LOW,
    sendEmail: false
  });
};

/**
 * Récupérer les notifications d'un vendeur
 */
const getNotifications = async (vendorId, options = {}) => {
  const {
    limit = 20,
    offset = 0,
    status = null,
    type = null,
    priority = null,
    storeId = null,
    unreadOnly = false
  } = options;

  let query = db('vendor_notifications')
    .where('vendor_id', vendorId)
    .where(function() {
      this.whereNull('expires_at')
        .orWhere('expires_at', '>', new Date());
    });

  if (status) {
    query = query.where('status', status);
  }

  if (type) {
    query = query.where('type', type);
  }

  if (priority) {
    query = query.where('priority', priority);
  }

  if (storeId) {
    query = query.where('store_id', storeId);
  }

  if (unreadOnly) {
    query = query.where('status', 'unread');
  }

  const notifications = await query
    .orderBy('created_at', 'desc')
    .limit(limit)
    .offset(offset);

  const total = await db('vendor_notifications')
    .where('vendor_id', vendorId)
    .where(function() {
      this.whereNull('expires_at')
        .orWhere('expires_at', '>', new Date());
    })
    .count('* as count')
    .first();

  return {
    notifications,
    total: parseInt(total.count),
    unread: await getUnreadCount(vendorId)
  };
};

/**
 * Compter les notifications non lues
 */
const getUnreadCount = async (vendorId) => {
  const result = await db('vendor_notifications')
    .where('vendor_id', vendorId)
    .where('status', 'unread')
    .where(function() {
      this.whereNull('expires_at')
        .orWhere('expires_at', '>', new Date());
    })
    .count('* as count')
    .first();

  return parseInt(result.count);
};

/**
 * Marquer une notification comme lue
 */
const markAsRead = async (notificationId, vendorId) => {
  const updated = await db('vendor_notifications')
    .where('id', notificationId)
    .where('vendor_id', vendorId)
    .update({
      status: 'read',
      read_at: new Date()
    })
    .returning('*');

  return updated[0];
};

/**
 * Marquer toutes les notifications comme lues
 */
const markAllAsRead = async (vendorId) => {
  return db('vendor_notifications')
    .where('vendor_id', vendorId)
    .where('status', 'unread')
    .update({
      status: 'read',
      read_at: new Date()
    });
};

/**
 * Archiver une notification
 */
const archiveNotification = async (notificationId, vendorId) => {
  const updated = await db('vendor_notifications')
    .where('id', notificationId)
    .where('vendor_id', vendorId)
    .update({
      status: 'archived',
      archived_at: new Date()
    })
    .returning('*');

  return updated[0];
};

/**
 * Supprimer une notification
 */
const deleteNotification = async (notificationId, vendorId) => {
  return db('vendor_notifications')
    .where('id', notificationId)
    .where('vendor_id', vendorId)
    .delete();
};

/**
 * Supprimer les notifications expirées
 */
const deleteExpiredNotifications = async () => {
  return db('vendor_notifications')
    .where('expires_at', '<', new Date())
    .delete();
};

/**
 * Envoyer une notification par email
 */
const sendEmailNotification = async (vendorId, notification) => {
  try {
    const vendor = await db('users')
      .where('id', vendorId)
      .first();

    if (!vendor || !vendor.email) {
      return;
    }

    await emailService.sendEmail({
      to: vendor.email,
      subject: `[AfrikMode] ${notification.title}`,
      html: `
        <h2>${notification.title}</h2>
        <p>${notification.message}</p>
        ${notification.action_url ? `
          <p>
            <a href="${process.env.API_BASE_URL}${notification.action_url}"
               style="background-color: #4CAF50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
              Voir les détails
            </a>
          </p>
        ` : ''}
        <hr>
        <p style="color: #999; font-size: 12px;">
          Vous recevez cet email car vous êtes vendeur sur AfrikMode.
        </p>
      `
    });
  } catch (error) {
    console.error('Error sending email notification:', error);
  }
};

/**
 * Récupérer les statistiques de notifications
 */
const getNotificationStats = async (vendorId) => {
  const stats = await db('vendor_notifications')
    .where('vendor_id', vendorId)
    .select('type', 'status', 'priority')
    .count('* as count')
    .groupBy('type', 'status', 'priority');

  const unreadCount = await getUnreadCount(vendorId);

  const byType = {};
  const byStatus = {};
  const byPriority = {};

  stats.forEach(stat => {
    byType[stat.type] = (byType[stat.type] || 0) + parseInt(stat.count);
    byStatus[stat.status] = (byStatus[stat.status] || 0) + parseInt(stat.count);
    byPriority[stat.priority] = (byPriority[stat.priority] || 0) + parseInt(stat.count);
  });

  return {
    unread: unreadCount,
    byType,
    byStatus,
    byPriority
  };
};

module.exports = {
  NOTIFICATION_TYPES,
  PRIORITIES,
  createNotification,
  notifyNewOrder,
  notifyPaymentReceived,
  notifyLowStock,
  notifyNewReview,
  notifyNewMessage,
  notifySystem,
  notifyPerformance,
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  archiveNotification,
  deleteNotification,
  deleteExpiredNotifications,
  getNotificationStats
};
