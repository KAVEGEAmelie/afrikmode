/**
 * VENDOR NOTIFICATION SOCKET SERVICE
 * Gestion des notifications en temps réel via Socket.io pour les vendeurs
 */

const jwt = require('jsonwebtoken');

class VendorNotificationSocketService {
  constructor(io) {
    this.io = io;
    this.connectedVendors = new Map(); // vendorId -> Set of socket IDs
    this.init();
  }

  init() {
    // Namespace dédié aux notifications vendeurs
    const vendorNamespace = this.io.of('/vendor-notifications');

    vendorNamespace.use((socket, next) => {
      // Authentification via token JWT
      const token = socket.handshake.auth.token || socket.handshake.query.token;

      if (!token) {
        return next(new Error('Authentication error: No token provided'));
      }

      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Vérifier que c'est bien un vendeur
        if (decoded.role !== 'vendor') {
          return next(new Error('Authorization error: Not a vendor'));
        }

        socket.vendorId = decoded.id;
        socket.userId = decoded.id;
        next();
      } catch (error) {
        return next(new Error('Authentication error: Invalid token'));
      }
    });

    vendorNamespace.on('connection', (socket) => {
      const vendorId = socket.vendorId;
      console.log(`✅ Vendor ${vendorId} connected to notifications (socket: ${socket.id})`);

      // Ajouter le socket à la room du vendeur
      socket.join(`vendor_${vendorId}`);

      // Tracker la connexion
      if (!this.connectedVendors.has(vendorId)) {
        this.connectedVendors.set(vendorId, new Set());
      }
      this.connectedVendors.get(vendorId).add(socket.id);

      // Envoyer un message de confirmation
      socket.emit('connected', {
        message: 'Connected to vendor notifications',
        vendorId: vendorId
      });

      // Événement: Demander les notifications non lues
      socket.on('request_unread_count', async () => {
        try {
          const notificationService = require('./vendorNotificationService');
          const count = await notificationService.getUnreadCount(vendorId);

          socket.emit('unread_count', { count });
        } catch (error) {
          console.error('Error getting unread count:', error);
          socket.emit('error', { message: 'Error fetching unread count' });
        }
      });

      // Événement: Marquer une notification comme lue (depuis le client)
      socket.on('mark_as_read', async (notificationId) => {
        try {
          const notificationService = require('./vendorNotificationService');
          await notificationService.markAsRead(notificationId, vendorId);

          socket.emit('notification_read', { notificationId });
        } catch (error) {
          console.error('Error marking notification as read:', error);
          socket.emit('error', { message: 'Error marking notification as read' });
        }
      });

      // Événement: Supprimer une notification (depuis le client)
      socket.on('delete_notification', async (notificationId) => {
        try {
          const notificationService = require('./vendorNotificationService');
          await notificationService.deleteNotification(notificationId, vendorId);

          socket.emit('notification_deleted', { notificationId });
        } catch (error) {
          console.error('Error deleting notification:', error);
          socket.emit('error', { message: 'Error deleting notification' });
        }
      });

      // Déconnexion
      socket.on('disconnect', () => {
        console.log(`❌ Vendor ${vendorId} disconnected from notifications (socket: ${socket.id})`);

        const vendorSockets = this.connectedVendors.get(vendorId);
        if (vendorSockets) {
          vendorSockets.delete(socket.id);
          if (vendorSockets.size === 0) {
            this.connectedVendors.delete(vendorId);
          }
        }
      });

      // Gestion des erreurs
      socket.on('error', (error) => {
        console.error(`Socket error for vendor ${vendorId}:`, error);
      });
    });

    console.log('📡 Vendor Notification Socket Service initialized');
  }

  /**
   * Envoyer une notification à un vendeur spécifique
   */
  sendNotificationToVendor(vendorId, notification) {
    const vendorNamespace = this.io.of('/vendor-notifications');
    vendorNamespace.to(`vendor_${vendorId}`).emit('new_notification', notification);
    console.log(`📬 Notification sent to vendor ${vendorId}`);
  }

  /**
   * Envoyer le compteur de notifications non lues
   */
  sendUnreadCount(vendorId, count) {
    const vendorNamespace = this.io.of('/vendor-notifications');
    vendorNamespace.to(`vendor_${vendorId}`).emit('unread_count', { count });
  }

  /**
   * Vérifier si un vendeur est connecté
   */
  isVendorConnected(vendorId) {
    return this.connectedVendors.has(vendorId) && this.connectedVendors.get(vendorId).size > 0;
  }

  /**
   * Obtenir le nombre de connexions actives d'un vendeur
   */
  getVendorConnectionCount(vendorId) {
    const vendorSockets = this.connectedVendors.get(vendorId);
    return vendorSockets ? vendorSockets.size : 0;
  }

  /**
   * Obtenir tous les vendeurs connectés
   */
  getConnectedVendors() {
    return Array.from(this.connectedVendors.keys());
  }

  /**
   * Obtenir le nombre total de connexions
   */
  getTotalConnections() {
    let total = 0;
    this.connectedVendors.forEach(sockets => {
      total += sockets.size;
    });
    return total;
  }
}

module.exports = VendorNotificationSocketService;
