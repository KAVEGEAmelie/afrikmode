const redis = require('../config/redis');

/**
 * Service de gestion de la blacklist des tokens JWT
 * Utilise Redis pour stocker les tokens révoqués
 */
class TokenBlacklistService {
  constructor() {
    this.prefix = 'blacklist:token:';
    this.defaultTTL = 7 * 24 * 60 * 60; // 7 jours par défaut (même durée que le token JWT)
  }

  /**
   * Ajouter un token à la blacklist
   * @param {string} token - Le token JWT à blacklister
   * @param {number} ttl - Durée de vie en secondes (optionnel)
   * @returns {Promise<boolean>}
   */
  async add(token, ttl = null) {
    try {
      // Extraire l'expiration du token si possible
      let tokenTTL = ttl || this.defaultTTL;
      
      try {
        const jwt = require('jsonwebtoken');
        const decoded = jwt.decode(token);
        if (decoded && decoded.exp) {
          // Calculer le TTL basé sur l'expiration du token
          const expiresIn = decoded.exp - Math.floor(Date.now() / 1000);
          if (expiresIn > 0) {
            tokenTTL = expiresIn;
          }
        }
      } catch (e) {
        // Si on ne peut pas décoder, utiliser le TTL par défaut
      }

      const key = this.prefix + token;
      
      // Utiliser Redis si disponible, sinon fallback en mémoire (non persistant)
      if (redis.isConnected && redis.client) {
        await redis.set(key, '1', tokenTTL);
        console.log(`🔒 Token ajouté à la blacklist (TTL: ${tokenTTL}s)`);
        return true;
      } else {
        // Fallback: en mode dégradé, on log mais on ne peut pas blacklister
        console.warn('⚠️ Redis non disponible - blacklist non persistante');
        return false;
      }
    } catch (error) {
      console.error('❌ Erreur lors de l\'ajout du token à la blacklist:', error);
      return false;
    }
  }

  /**
   * Vérifier si un token est dans la blacklist
   * @param {string} token - Le token JWT à vérifier
   * @returns {Promise<boolean>}
   */
  async isBlacklisted(token) {
    try {
      const key = this.prefix + token;
      
      if (redis.isConnected && redis.client) {
        const exists = await redis.exists(key);
        return exists === 1;
      } else {
        // En mode dégradé, on considère que le token n'est pas blacklisté
        // (mieux vaut autoriser que bloquer si Redis est down)
        return false;
      }
    } catch (error) {
      console.error('❌ Erreur lors de la vérification de la blacklist:', error);
      // En cas d'erreur, on considère que le token n'est pas blacklisté
      return false;
    }
  }

  /**
   * Retirer un token de la blacklist (utile pour les tests ou cas spéciaux)
   * @param {string} token - Le token JWT à retirer
   * @returns {Promise<boolean>}
   */
  async remove(token) {
    try {
      const key = this.prefix + token;
      
      if (redis.isConnected && redis.client) {
        await redis.del(key);
        console.log(`✅ Token retiré de la blacklist`);
        return true;
      } else {
        return false;
      }
    } catch (error) {
      console.error('❌ Erreur lors du retrait du token de la blacklist:', error);
      return false;
    }
  }

  /**
   * Nettoyer tous les tokens expirés (appelé périodiquement)
   * Note: Redis gère automatiquement l'expiration, mais cette méthode peut être utile
   * @returns {Promise<number>} Nombre de tokens nettoyés
   */
  async cleanup() {
    try {
      if (redis.isConnected && redis.client) {
        // Redis gère automatiquement l'expiration via TTL
        // Cette méthode est principalement pour les statistiques
        const pattern = this.prefix + '*';
        const keys = await redis.keys(pattern);
        return keys ? keys.length : 0;
      }
      return 0;
    } catch (error) {
      console.error('❌ Erreur lors du nettoyage de la blacklist:', error);
      return 0;
    }
  }

  /**
   * Obtenir des statistiques sur la blacklist
   * @returns {Promise<object>}
   */
  async getStats() {
    try {
      if (redis.isConnected && redis.client) {
        const pattern = this.prefix + '*';
        const keys = await redis.keys(pattern);
        return {
          total: keys ? keys.length : 0,
          redis_connected: true
        };
      }
      return {
        total: 0,
        redis_connected: false
      };
    } catch (error) {
      console.error('❌ Erreur lors de la récupération des stats:', error);
      return {
        total: 0,
        redis_connected: false,
        error: error.message
      };
    }
  }
}

module.exports = new TokenBlacklistService();

