/**
 * Helper pour gérer les URLs des images
 */

const path = require('path');

/**
 * Normalise un chemin d'image (retire les préfixes en trop)
 */
const normalizeImagePath = (imagePath) => {
  if (!imagePath || typeof imagePath !== 'string') return imagePath;
  
  // Convertir les backslashes Windows en slashes
  let normalized = imagePath.replace(/\\/g, '/');
  
  // Retirer '/' au début si présent
  if (normalized.startsWith('/')) {
    normalized = normalized.substring(1);
  }
  
  // Retirer 'uploads/' ou '/uploads/' du début si présent (évite uploads/uploads/)
  if (normalized.startsWith('uploads/')) {
    normalized = normalized.substring(8);  // Retire 'uploads/'
  }
  
  return normalized;
};

/**
 * Génère l'URL complète d'une image
 * @param {string} imagePath - Chemin relatif de l'image
 * @returns {string} URL complète de l'image
 */
const getImageUrl = (imagePath) => {
  if (!imagePath || imagePath.trim() === '') {
    return null;
  }

  // UPLOADS_URL est dédié au service des images (ex: http://localhost:3001 en local).
  // On le privilégie sur BASE_URL, qui reste réservé aux webhooks/paiements (tunnel public).
  const baseUrl = process.env.UPLOADS_URL || process.env.BASE_URL || process.env.BACKEND_URL || process.env.API_URL || 'http://localhost:3001';

  // Si c'est deja une URL complete, conserver son path mais normaliser le domaine
  // quand il s'agit d'un ancien tunnel/ngrok ou d'une URL uploads d'un autre host.
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    try {
      const parsed = new URL(imagePath);
      const base = new URL(baseUrl);
      const isLegacyTunnel = parsed.hostname.includes('ngrok');
      const isDifferentHostUpload = parsed.pathname.startsWith('/uploads/') && parsed.host !== base.host;

      if (isLegacyTunnel || isDifferentHostUpload) {
        const cleanPath = normalizeImagePath(parsed.pathname);
        return `${baseUrl}/uploads/${cleanPath}`;
      }
    } catch {
      // En cas d'URL invalide, on garde la valeur brute.
    }

    return imagePath;
  }
  
  // Normaliser le chemin pour éviter les doublons
  const cleanPath = normalizeImagePath(imagePath);
  
  // Construire l'URL complète avec /uploads/
  return `${baseUrl}/uploads/${cleanPath}`;
};

/**
 * Transforme un produit pour ajouter les URLs complètes des images
 * @param {Object} product - Produit à transformer
 * @returns {Object} Produit avec URLs complètes
 */
const transformProductImages = (product) => {
  if (!product) return product;

  return {
    ...product,
    primary_image: getImageUrl(product.primary_image),
    images: product.images 
      ? (Array.isArray(product.images) 
          ? product.images.map(img => getImageUrl(img))
          : JSON.parse(product.images).map(img => getImageUrl(img)))
      : [],
    // Pour compatibilité avec le frontend
    image_url: getImageUrl(product.primary_image)
  };
};

/**
 * Transforme une liste de produits
 * @param {Array} products - Liste de produits
 * @returns {Array} Produits avec URLs complètes
 */
const transformProductsImages = (products) => {
  if (!Array.isArray(products)) return products;
  return products.map(transformProductImages);
};

/**
 * Transforme une boutique pour ajouter les URLs complètes des images
 * @param {Object} store - Boutique à transformer
 * @returns {Object} Boutique avec URLs complètes
 */
const transformStoreImages = (store) => {
  if (!store) return store;

  return {
    ...store,
    logo_url: getImageUrl(store.logo_url),
    banner_url: getImageUrl(store.banner_url)
  };
};

/**
 * Transforme un utilisateur pour ajouter l'URL complète de l'avatar
 * @param {Object} user - Utilisateur à transformer
 * @returns {Object} Utilisateur avec URL complète
 */
const transformUserAvatar = (user) => {
  if (!user) return user;

  return {
    ...user,
    avatar_url: getImageUrl(user.avatar_url)
  };
};

module.exports = {
  getImageUrl,
  normalizeImagePath,
  transformProductImages,
  transformProductsImages,
  transformStoreImages,
  transformUserAvatar
};
