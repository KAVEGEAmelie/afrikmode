/**
 * Helpers pour les notifications
 */

const notificationService = require('./notificationService');
const db = require('../config/database');

class NotificationHelpers {

  /**
   * Envoyer une notification de bienvenue
   */
  static async sendWelcomeNotification(user) {
    try {
      await notificationService.sendPushNotification({
        userId: user.id,
        type: 'welcome',
        title: 'Bienvenue sur AfrikMode ! 🎉',
        body: `Bonjour ${user.first_name}, découvrez nos magnifiques collections africaines`,
        category: 'account',
        priority: 'normal',
        data: {
          action: 'welcome',
          userId: user.id
        },
        actionUrl: '/welcome',
        tenantId: user.tenant_id
      });
    } catch (error) {
      console.error('Erreur notification de bienvenue:', error);
    }
  }

  /**
   * Envoyer une notification de commande
   */
  static async sendOrderNotification(user, order, type) {
    try {
      const notifications = {
        created: {
          title: 'Commande confirmée ! 📦',
          body: `Votre commande #${order.order_number} a été confirmée`
        },
        shipped: {
          title: 'Commande expédiée ! 🚚',
          body: `Votre commande #${order.order_number} est en route`
        },
        delivered: {
          title: 'Commande livrée ! ✅',
          body: `Votre commande #${order.order_number} a été livrée`
        },
        cancelled: {
          title: 'Commande annulée ❌',
          body: `Votre commande #${order.order_number} a été annulée`
        }
      };

      const notification = notifications[type];
      if (!notification) return;

      await notificationService.sendPushNotification({
        userId: user.id,
        type: 'order',
        title: notification.title,
        body: notification.body,
        category: 'order',
        priority: 'high',
        data: {
          action: 'order',
          orderId: order.id,
          orderNumber: order.order_number,
          type: type
        },
        actionUrl: `/orders/${order.id}`,
        relatedOrderId: order.id,
        tenantId: user.tenant_id
      });
    } catch (error) {
      console.error('Erreur notification de commande:', error);
    }
  }

  /**
   * Envoyer une notification de paiement
   */
  static async sendPaymentNotification(user, payment, type) {
    try {
      const notifications = {
        success: {
          title: 'Paiement réussi ! 💳',
          body: `Votre paiement de ${payment.amount} FCFA a été traité`
        },
        failed: {
          title: 'Paiement échoué ❌',
          body: `Votre paiement de ${payment.amount} FCFA a échoué`
        },
        refunded: {
          title: 'Remboursement effectué 💰',
          body: `Votre remboursement de ${payment.amount} FCFA a été traité`
        }
      };

      const notification = notifications[type];
      if (!notification) return;

      await notificationService.sendPushNotification({
        userId: user.id,
        type: 'payment',
        title: notification.title,
        body: notification.body,
        category: 'payment',
        priority: 'high',
        data: {
          action: 'payment',
          paymentId: payment.id,
          amount: payment.amount,
          type: type
        },
        actionUrl: `/payments/${payment.id}`,
        tenantId: user.tenant_id
      });
    } catch (error) {
      console.error('Erreur notification de paiement:', error);
    }
  }

  /**
   * Envoyer une notification de promotion
   */
  static async sendPromotionNotification(user, promotion) {
    try {
      await notificationService.sendPushNotification({
        userId: user.id,
        type: 'promotion',
        title: 'Nouvelle promotion ! 🎁',
        body: `${promotion.title} - ${promotion.description}`,
        category: 'promotion',
        priority: 'normal',
        data: {
          action: 'promotion',
          promotionId: promotion.id,
          discount: promotion.discount
        },
        actionUrl: `/promotions/${promotion.id}`,
        relatedCouponId: promotion.id,
        tenantId: user.tenant_id
      });
    } catch (error) {
      console.error('Erreur notification de promotion:', error);
    }
  }

  /**
   * Envoyer une notification de support
   */
  static async sendSupportNotification(user, ticket, type) {
    try {
      const notifications = {
        created: {
          title: 'Ticket de support créé 📝',
          body: `Votre ticket #${ticket.ticket_number} a été créé`
        },
        updated: {
          title: 'Réponse à votre ticket 💬',
          body: `Nouvelle réponse pour le ticket #${ticket.ticket_number}`
        },
        resolved: {
          title: 'Ticket résolu ✅',
          body: `Votre ticket #${ticket.ticket_number} a été résolu`
        }
      };

      const notification = notifications[type];
      if (!notification) return;

      await notificationService.sendPushNotification({
        userId: user.id,
        type: 'support',
        title: notification.title,
        body: notification.body,
        category: 'support',
        priority: 'normal',
        data: {
          action: 'support',
          ticketId: ticket.id,
          ticketNumber: ticket.ticket_number,
          type: type
        },
        actionUrl: `/support/tickets/${ticket.id}`,
        relatedTicketId: ticket.id,
        tenantId: user.tenant_id
      });
    } catch (error) {
      console.error('Erreur notification de support:', error);
    }
  }

  /**
   * Envoyer une notification de stock faible
   */
  static async sendLowStockNotification(vendor, product) {
    try {
      await notificationService.sendPushNotification({
        userId: vendor.id,
        type: 'inventory',
        title: 'Stock faible ! ⚠️',
        body: `Le produit "${product.name}" a un stock faible (${product.stock_quantity} restants)`,
        category: 'system',
        priority: 'high',
        data: {
          action: 'inventory',
          productId: product.id,
          stockQuantity: product.stock_quantity
        },
        actionUrl: `/products/${product.id}`,
        relatedProductId: product.id,
        tenantId: vendor.tenant_id
      });
    } catch (error) {
      console.error('Erreur notification de stock:', error);
    }
  }

  /**
   * Envoyer une notification de nouvelle commande (pour les vendeurs)
   */
  static async sendNewOrderNotification(vendor, order) {
    try {
      await notificationService.sendPushNotification({
        userId: vendor.id,
        type: 'vendor_order',
        title: 'Nouvelle commande ! 🛍️',
        body: `Nouvelle commande #${order.order_number} reçue`,
        category: 'order',
        priority: 'high',
        data: {
          action: 'vendor_order',
          orderId: order.id,
          orderNumber: order.order_number,
          totalAmount: order.total_amount
        },
        actionUrl: `/vendor/orders/${order.id}`,
        relatedOrderId: order.id,
        tenantId: vendor.tenant_id
      });
    } catch (error) {
      console.error('Erreur notification nouvelle commande vendeur:', error);
    }
  }

  /**
   * Envoyer une notification de newsletter
   */
  static async sendNewsletterNotification(user, newsletter) {
    try {
      await notificationService.sendPushNotification({
        userId: user.id,
        type: 'newsletter',
        title: newsletter.title,
        body: newsletter.excerpt || 'Nouvelle newsletter disponible',
        category: 'marketing',
        priority: 'low',
        data: {
          action: 'newsletter',
          newsletterId: newsletter.id
        },
        actionUrl: `/newsletter/${newsletter.id}`,
        tenantId: user.tenant_id
      });
    } catch (error) {
      console.error('Erreur notification newsletter:', error);
    }
  }

  /**
   * Envoyer une notification de système
   */
  static async sendSystemNotification(user, title, message, priority = 'normal') {
    try {
      await notificationService.sendPushNotification({
        userId: user.id,
        type: 'system',
        title: title,
        body: message,
        category: 'system',
        priority: priority,
        data: {
          action: 'system'
        },
        tenantId: user.tenant_id
      });
    } catch (error) {
      console.error('Erreur notification système:', error);
    }
  }

  /**
   * Envoyer une notification de confirmation de commande
   */
  static async sendOrderConfirmationNotification(order, user) {
    try {
      await notificationService.sendPushNotification({
        userId: user.id,
        type: 'order',
        title: 'Commande confirmée ! 📦',
        body: `Votre commande #${order.order_number} a été confirmée pour un montant de ${order.total_amount} FCFA`,
        category: 'order',
        priority: 'high',
        data: {
          action: 'order',
          orderId: order.id,
          orderNumber: order.order_number,
          totalAmount: order.total_amount
        },
        actionUrl: `/orders/${order.id}`,
        relatedOrderId: order.id,
        tenantId: user.tenant_id || user.id
      });
    } catch (error) {
      console.error('Erreur notification confirmation commande:', error);
    }
  }

  /**
   * Envoyer une notification de mise à jour de statut de commande
   */
  static async sendOrderStatusUpdateNotification(order, user, newStatus) {
    try {
      const statusMessages = {
        confirmed: 'confirmée ✅',
        processing: 'en préparation 📦',
        shipped: 'expédiée 🚚',
        delivered: 'livrée ✅',
        cancelled: 'annulée ❌'
      };

      const message = statusMessages[newStatus] || 'mise à jour';

      await notificationService.sendPushNotification({
        userId: user.id,
        type: 'order',
        title: `Commande ${message}`,
        body: `Votre commande #${order.order_number} a été ${message}`,
        category: 'order',
        priority: 'high',
        data: {
          action: 'order',
          orderId: order.id,
          orderNumber: order.order_number,
          status: newStatus
        },
        actionUrl: `/orders/${order.id}`,
        relatedOrderId: order.id,
        tenantId: user.tenant_id
      });
    } catch (error) {
      console.error('Erreur notification mise à jour commande:', error);
    }
  }

  /**
   * Envoyer une notification de demande d'avis
   */
  static async sendReviewRequestNotification(order, user) {
    try {
      await notificationService.sendPushNotification({
        userId: user.id,
        type: 'review',
        title: 'Donnez votre avis ! ⭐',
        body: `Votre commande #${order.order_number} a été livrée. Partagez votre expérience !`,
        category: 'reminder',
        priority: 'normal',
        data: {
          action: 'review',
          orderId: order.id,
          orderNumber: order.order_number
        },
        actionUrl: `/orders/${order.id}/review`,
        relatedOrderId: order.id,
        tenantId: user.tenant_id
      });
    } catch (error) {
      console.error('Erreur notification demande avis:', error);
    }
  }

  /**
   * Envoyer une notification de confirmation de livraison
   */
  static async sendDeliveryConfirmationNotification(userId, orderData) {
    try {
      await notificationService.sendPushNotification({
        userId: userId,
        type: 'delivery',
        title: 'Livraison confirmée ! ✅',
        body: `Vous avez confirmé la réception de votre commande #${orderData.order_number}`,
        category: 'order',
        priority: 'high',
        data: {
          action: 'delivery_confirmed',
          orderNumber: orderData.order_number,
          confirmedAt: orderData.confirmed_at
        },
        actionUrl: `/orders/${orderData.order_number}`,
        tenantId: orderData.tenant_id || userId
      });
    } catch (error) {
      console.error('Erreur notification confirmation livraison:', error);
    }
  }

  /**
   * Envoyer une notification de paiement vendeur après confirmation de livraison
   */
  static async sendVendorPaymentNotification(vendorUserId, payoutData, tenantId) {
    try {
      await notificationService.sendPushNotification({
        userId: vendorUserId,
        type: 'vendor_payment',
        title: 'Paiement commande credite',
        body: `Commande #${payoutData.order_number}: +${payoutData.amount} FCFA (commission ${payoutData.commission} FCFA)`,
        category: 'payment',
        priority: 'high',
        data: {
          action: 'vendor_payment',
          orderNumber: payoutData.order_number,
          amount: payoutData.amount,
          commission: payoutData.commission,
          transactionId: payoutData.transaction_id
        },
        actionUrl: '/vendor/finances',
        relatedOrderId: payoutData.order_id,
        tenantId: tenantId || vendorUserId
      });
    } catch (error) {
      console.error('Erreur notification paiement vendeur:', error);
    }
  }

  /**
   * Envoyer une notification quand les fonds deviennent disponibles
   */
  static async sendVendorFundsAvailableNotification(vendorUserId, fundsData, tenantId) {
    try {
      await notificationService.sendPushNotification({
        userId: vendorUserId,
        type: 'vendor_funds_available',
        title: 'Fonds disponibles au retrait',
        body: `Commande #${fundsData.order_number}: ${fundsData.amount} FCFA est maintenant disponible`,
        category: 'payment',
        priority: 'normal',
        data: {
          action: 'vendor_funds_available',
          orderNumber: fundsData.order_number,
          amount: fundsData.amount,
          availableBalance: fundsData.available_balance
        },
        actionUrl: '/vendor/finances/payouts',
        tenantId: tenantId || vendorUserId
      });
    } catch (error) {
      console.error('Erreur notification fonds vendeur disponibles:', error);
    }
  }

  /**
   * Notifier la mise en ligne d'un nouveau produit
   */
  static async sendNewProductNotification(product, category, tenantId) {
    try {
      const title = 'Nouveau produit disponible';
      const body = `${product.name} est maintenant disponible dans ${category?.name || 'la boutique'}`;

      const users = await db('users')
        .where({ role: 'customer', is_active: true, tenant_id: tenantId })
        .pluck('id');

      for (const userId of users) {
        await notificationService.sendPushNotification({
          userId,
          type: 'product',
          title,
          body,
          category: 'product',
          priority: 'normal',
          data: {
            action: 'new_product',
            productId: product.id,
            categoryId: category?.id || null
          },
          actionUrl: `/products/${product.slug || product.id}`,
          relatedProductId: product.id,
          tenantId: tenantId || userId
        });
      }
    } catch (error) {
      console.error('Erreur notification nouveau produit:', error);
    }
  }

  /**
   * Récupérer les utilisateurs intéressés par un produit
   */
  static async getUsersInterestedInProduct(productId, tenantId) {
    try {
      if (await db.schema.hasTable('wishlists')) {
        const rows = await db('wishlists as w')
          .join('users as u', 'u.id', 'w.user_id')
          .where('w.product_id', productId)
          .where('u.is_active', true)
          .where('u.tenant_id', tenantId)
          .distinct('w.user_id');

        return rows.map((row) => row.user_id);
      }

      return [];
    } catch (error) {
      console.error('Erreur recuperation utilisateurs interesses:', error);
      return [];
    }
  }

  /**
   * Notifier le retour en stock
   */
  static async sendBackInStockNotification(product, interestedUsers, tenantId) {
    try {
      for (const userId of interestedUsers || []) {
        await notificationService.sendPushNotification({
          userId,
          type: 'product_stock',
          title: 'Produit de retour en stock',
          body: `${product.name} est a nouveau disponible`,
          category: 'product',
          priority: 'high',
          data: {
            action: 'back_in_stock',
            productId: product.id
          },
          actionUrl: `/products/${product.slug || product.id}`,
          relatedProductId: product.id,
          tenantId: tenantId || userId
        });
      }
    } catch (error) {
      console.error('Erreur notification retour en stock:', error);
    }
  }

  /**
   * Notifier une promotion produit
   */
  static async sendProductOnSaleNotification(product, saleData, tenantId) {
    try {
      const interestedUsers = await NotificationHelpers.getUsersInterestedInProduct(product.id, tenantId);

      for (const userId of interestedUsers) {
        await notificationService.sendPushNotification({
          userId,
          type: 'product_sale',
          title: 'Promotion sur un produit suivi',
          body: `${product.name}: -${saleData?.discountPercentage || saleData?.discount || 0}% pendant une duree limitee`,
          category: 'promotion',
          priority: 'normal',
          data: {
            action: 'product_sale',
            productId: product.id,
            saleData: saleData || {}
          },
          actionUrl: `/products/${product.slug || product.id}`,
          relatedProductId: product.id,
          tenantId: tenantId || userId
        });
      }
    } catch (error) {
      console.error('Erreur notification promotion produit:', error);
    }
  }

  /**
   * Notifier un nouveau coupon
   */
  static async sendNewCouponNotification(coupon, eligibleUsers, tenantId) {
    try {
      for (const userId of eligibleUsers || []) {
        await notificationService.sendPushNotification({
          userId,
          type: 'coupon',
          title: 'Nouveau coupon disponible',
          body: `Utilisez le code ${coupon.code} pour beneficier d'une reduction`,
          category: 'promotion',
          priority: 'normal',
          data: {
            action: 'new_coupon',
            couponId: coupon.id,
            code: coupon.code
          },
          actionUrl: '/coupons',
          relatedCouponId: coupon.id,
          tenantId: tenantId || userId
        });
      }
    } catch (error) {
      console.error('Erreur notification nouveau coupon:', error);
    }
  }

  /**
   * Notifier un coupon expirant bientot
   */
  static async sendCouponExpiringNotification(coupon, user) {
    try {
      await notificationService.sendPushNotification({
        userId: user.id,
        type: 'coupon_expiring',
        title: 'Votre coupon expire bientot',
        body: `Le coupon ${coupon.code} expire bientot. Utilisez-le avant sa date limite`,
        category: 'promotion',
        priority: 'normal',
        data: {
          action: 'coupon_expiring',
          couponId: coupon.id,
          code: coupon.code
        },
        actionUrl: '/checkout',
        relatedCouponId: coupon.id,
        tenantId: user.tenant_id || user.id
      });
    } catch (error) {
      console.error('Erreur notification coupon expirant:', error);
    }
  }

  /**
   * Notification paiement reussi
   */
  static async sendPaymentSuccessNotification(paymentData, orderData, userData) {
    try {
      await notificationService.sendPushNotification({
        userId: userData.id,
        type: 'payment',
        title: 'Paiement confirme',
        body: `Votre paiement de ${paymentData.amount} FCFA pour la commande #${orderData.order_number} a ete confirme`,
        category: 'payment',
        priority: 'high',
        data: {
          action: 'payment_success',
          paymentId: paymentData.id,
          orderId: orderData.id,
          orderNumber: orderData.order_number
        },
        actionUrl: `/orders/${orderData.id}`,
        relatedOrderId: orderData.id,
        tenantId: userData.tenant_id || userData.id
      });
    } catch (error) {
      console.error('Erreur notification paiement reussi:', error);
    }
  }

  /**
   * Notification paiement echoue
   */
  static async sendPaymentFailedNotification(paymentData, orderData, userData) {
    try {
      await notificationService.sendPushNotification({
        userId: userData.id,
        type: 'payment_failed',
        title: 'Paiement echoue',
        body: `Le paiement de ${paymentData.amount} FCFA pour la commande #${orderData.order_number} a echoue`,
        category: 'payment',
        priority: 'high',
        data: {
          action: 'payment_failed',
          paymentId: paymentData.id,
          orderId: orderData.id,
          orderNumber: orderData.order_number
        },
        actionUrl: `/orders/${orderData.id}`,
        relatedOrderId: orderData.id,
        tenantId: userData.tenant_id || userData.id
      });
    } catch (error) {
      console.error('Erreur notification paiement echoue:', error);
    }
  }

  /**
   * Notification client: paiement cash recu
   */
  static async sendCashPaymentReceivedNotification(userId, data) {
    try {
      await notificationService.sendPushNotification({
        userId,
        type: 'cash_payment_received',
        title: 'Paiement a la livraison confirme',
        body: `Votre paiement pour la commande #${data.order_number} a bien ete enregistre`,
        category: 'payment',
        priority: 'high',
        data: {
          action: 'cash_payment_received',
          orderNumber: data.order_number,
          amount: data.amount
        },
        actionUrl: '/orders',
        tenantId: userId
      });
    } catch (error) {
      console.error('Erreur notification paiement cash recu:', error);
    }
  }

  /**
   * Notification vendeur: collecte cash effectuee
   */
  static async sendVendorCashCollectionNotification(vendorUserId, data) {
    try {
      await notificationService.sendPushNotification({
        userId: vendorUserId,
        type: 'vendor_cash_collection',
        title: 'Collecte cash enregistree',
        body: `Commande #${data.order_number}: collecte ${data.total_collected} FCFA, commission a reverser ${data.commission_to_remit} FCFA`,
        category: 'payment',
        priority: 'high',
        data: {
          action: 'vendor_cash_collection',
          ...data
        },
        actionUrl: '/vendor/finances',
        tenantId: vendorUserId
      });
    } catch (error) {
      console.error('Erreur notification collecte cash vendeur:', error);
    }
  }

  /**
   * Notification vendeur: confirmation de commission payee
   */
  static async sendCommissionPaidConfirmation(vendorUserId, data) {
    try {
      await notificationService.sendPushNotification({
        userId: vendorUserId,
        type: 'commission_paid',
        title: 'Commission reversee avec succes',
        body: `Nous avons bien recu votre versement de ${data.amount} FCFA`,
        category: 'payment',
        priority: 'normal',
        data: {
          action: 'commission_paid',
          ...data
        },
        actionUrl: '/vendor/finances',
        tenantId: vendorUserId
      });
    } catch (error) {
      console.error('Erreur notification commission payee:', error);
    }
  }

  /**
   * Notification vendeur: commission en retard
   */
  static async sendOverdueCommissionAlert(vendorUserId, data) {
    try {
      await notificationService.sendPushNotification({
        userId: vendorUserId,
        type: 'commission_overdue',
        title: 'Commission en retard',
        body: `La commission de ${data.amount} FCFA liee a la commande ${data.order_id} est en retard`,
        category: 'payment',
        priority: 'high',
        data: {
          action: 'commission_overdue',
          ...data
        },
        actionUrl: '/vendor/finances',
        tenantId: vendorUserId
      });
    } catch (error) {
      console.error('Erreur notification commission en retard:', error);
    }
  }

  /**
   * Notification admin: paiement COD collecte
   */
  static async sendCODPaymentCollectedNotification(vendorUserId, data) {
    try {
      await notificationService.sendPushNotification({
        userId: vendorUserId,
        type: 'cod_payment_collected',
        title: 'Paiement COD collecte',
        body: `Commande #${data.order_number}: ${data.amount} FCFA collectes, commission ${data.commission} FCFA`,
        category: 'payment',
        priority: 'normal',
        data: {
          action: 'cod_payment_collected',
          ...data
        },
        actionUrl: '/admin/payments/cod',
        tenantId: vendorUserId
      });
    } catch (error) {
      console.error('Erreur notification COD collecte:', error);
    }
  }

  /**
   * Notification admin: commission COD payee
   */
  static async sendCommissionPaymentReceivedNotification(vendorUserId, data) {
    try {
      await notificationService.sendPushNotification({
        userId: vendorUserId,
        type: 'commission_payment_received',
        title: 'Commission recue',
        body: `Commission de ${data.amount} FCFA recue pour la commande ${data.order_id}`,
        category: 'payment',
        priority: 'normal',
        data: {
          action: 'commission_payment_received',
          ...data
        },
        actionUrl: '/admin/payments/commissions',
        tenantId: vendorUserId
      });
    } catch (error) {
      console.error('Erreur notification reception commission:', error);
    }
  }
}

module.exports = NotificationHelpers;