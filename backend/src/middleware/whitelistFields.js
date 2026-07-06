/**
 * Middleware pour whitelist les champs autorisés dans les requêtes PUT/POST
 * Protège contre le mass assignment
 * 
 * Usage:
 * router.put('/users/:id', whitelistFields(['name', 'email', 'phone']), updateUser);
 * router.post('/products', whitelistFields(['name', 'description', 'price']), createProduct);
 */

const whitelistFields = (allowedFields) => {
  return (req, res, next) => {
    // Seulement pour PUT, POST, PATCH
    if (!['PUT', 'POST', 'PATCH'].includes(req.method)) {
      return next();
    }

    // Si aucun champ autorisé n'est défini, passer
    if (!allowedFields || !Array.isArray(allowedFields) || allowedFields.length === 0) {
      return next();
    }

    // Créer un objet avec uniquement les champs autorisés
    const filteredBody = {};
    const filteredQuery = {};
    const filteredParams = {};

    // Filtrer req.body
    if (req.body && typeof req.body === 'object') {
      allowedFields.forEach(field => {
        if (req.body.hasOwnProperty(field)) {
          filteredBody[field] = req.body[field];
        }
      });
    }

    // Filtrer req.query (pour les requêtes GET avec body)
    if (req.query && typeof req.query === 'object') {
      allowedFields.forEach(field => {
        if (req.query.hasOwnProperty(field)) {
          filteredQuery[field] = req.query[field];
        }
      });
    }

    // Remplacer les objets originaux par les versions filtrées
    req.body = filteredBody;
    
    // Log les champs filtrés en mode développement
    if (process.env.NODE_ENV === 'development') {
      const originalKeys = Object.keys(req.body || {});
      const filteredKeys = Object.keys(filteredBody);
      const removedKeys = originalKeys.filter(key => !filteredKeys.includes(key));
      
      if (removedKeys.length > 0) {
        console.log(`⚠️ Whitelist: ${removedKeys.length} champ(s) filtré(s):`, removedKeys);
      }
    }

    next();
  };
};

/**
 * Middleware pour whitelist avec options avancées
 * @param {Object} options - Options de configuration
 * @param {string[]} options.fields - Champs autorisés
 * @param {boolean} options.allowNested - Autoriser les objets imbriqués
 * @param {Object} options.nestedFields - Champs imbriqués autorisés { 'address': ['street', 'city'] }
 */
const whitelistFieldsAdvanced = (options) => {
  const { fields = [], allowNested = false, nestedFields = {} } = options;

  return (req, res, next) => {
    if (!['PUT', 'POST', 'PATCH'].includes(req.method)) {
      return next();
    }

    if (!fields || fields.length === 0) {
      return next();
    }

    const filterObject = (obj, allowedFields, nestedConfig = {}) => {
      const filtered = {};
      
      allowedFields.forEach(field => {
        if (obj.hasOwnProperty(field)) {
          // Si c'est un objet imbriqué et qu'on a une config pour lui
          if (allowNested && typeof obj[field] === 'object' && obj[field] !== null && !Array.isArray(obj[field])) {
            if (nestedConfig[field]) {
              filtered[field] = filterObject(obj[field], nestedConfig[field], nestedConfig);
            } else {
              filtered[field] = obj[field]; // Garder tel quel si pas de config
            }
          } else {
            filtered[field] = obj[field];
          }
        }
      });

      return filtered;
    };

    req.body = filterObject(req.body || {}, fields, nestedFields);
    next();
  };
};

module.exports = whitelistFields;
module.exports.whitelistFields = whitelistFields;
module.exports.whitelistFieldsAdvanced = whitelistFieldsAdvanced;

