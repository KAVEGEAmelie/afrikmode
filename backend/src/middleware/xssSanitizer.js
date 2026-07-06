/**
 * Middleware de sanitization XSS
 * Nettoie les données entrantes pour prévenir les attaques XSS
 * 
 * Usage:
 * app.use(xssSanitizer);
 */

const createDOMPurify = require('dompurify');
const { JSDOM } = require('jsdom');

// Créer un environnement DOM pour DOMPurify (nécessaire en Node.js)
const window = new JSDOM('').window;
const DOMPurify = createDOMPurify(window);

/**
 * Sanitizer récursif pour objets et tableaux
 */
const sanitizeValue = (value) => {
  if (value === null || value === undefined) {
    return value;
  }

  // String: sanitize avec DOMPurify
  if (typeof value === 'string') {
    // DOMPurify nettoie le HTML malveillant
    return DOMPurify.sanitize(value, {
      ALLOWED_TAGS: [], // Pas de tags HTML autorisés par défaut
      ALLOWED_ATTR: [],
      KEEP_CONTENT: true // Garder le contenu texte mais supprimer les tags
    });
  }

  // Array: sanitize chaque élément
  if (Array.isArray(value)) {
    return value.map(item => sanitizeValue(item));
  }

  // Object: sanitize récursivement
  if (typeof value === 'object') {
    const sanitized = {};
    for (const key in value) {
      if (value.hasOwnProperty(key)) {
        // Sanitize aussi les clés
        const sanitizedKey = typeof key === 'string' 
          ? DOMPurify.sanitize(key, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] })
          : key;
        sanitized[sanitizedKey] = sanitizeValue(value[key]);
      }
    }
    return sanitized;
  }

  // Autres types (number, boolean, etc.): retourner tel quel
  return value;
};

/**
 * Middleware principal de sanitization XSS
 */
const xssSanitizer = (req, res, next) => {
  try {
    // Sanitize req.body
    if (req.body && typeof req.body === 'object') {
      req.body = sanitizeValue(req.body);
    }

    // Sanitize req.query
    if (req.query && typeof req.query === 'object') {
      req.query = sanitizeValue(req.query);
    }

    // Sanitize req.params (moins critique mais bon à faire)
    if (req.params && typeof req.params === 'object') {
      req.params = sanitizeValue(req.params);
    }

    next();
  } catch (error) {
    console.error('❌ Erreur lors de la sanitization XSS:', error);
    // En cas d'erreur, continuer quand même (ne pas bloquer la requête)
    next();
  }
};

/**
 * Sanitizer personnalisé avec options
 * @param {Object} options - Options de configuration
 * @param {string[]} options.allowedTags - Tags HTML autorisés (par défaut: aucun)
 * @param {string[]} options.allowedAttributes - Attributs autorisés
 * @param {boolean} options.allowHTML - Autoriser le HTML (dangereux, utiliser avec précaution)
 */
const xssSanitizerCustom = (options = {}) => {
  const {
    allowedTags = [],
    allowedAttributes = [],
    allowHTML = false
  } = options;

  const sanitizeValueCustom = (value) => {
    if (value === null || value === undefined) {
      return value;
    }

    if (typeof value === 'string') {
      return DOMPurify.sanitize(value, {
        ALLOWED_TAGS: allowHTML ? allowedTags : [],
        ALLOWED_ATTR: allowHTML ? allowedAttributes : [],
        KEEP_CONTENT: true
      });
    }

    if (Array.isArray(value)) {
      return value.map(item => sanitizeValueCustom(item));
    }

    if (typeof value === 'object') {
      const sanitized = {};
      for (const key in value) {
        if (value.hasOwnProperty(key)) {
          const sanitizedKey = typeof key === 'string' 
            ? DOMPurify.sanitize(key, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] })
            : key;
          sanitized[sanitizedKey] = sanitizeValueCustom(value[key]);
        }
      }
      return sanitized;
    }

    return value;
  };

  return (req, res, next) => {
    try {
      if (req.body && typeof req.body === 'object') {
        req.body = sanitizeValueCustom(req.body);
      }
      if (req.query && typeof req.query === 'object') {
        req.query = sanitizeValueCustom(req.query);
      }
      if (req.params && typeof req.params === 'object') {
        req.params = sanitizeValueCustom(req.params);
      }
      next();
    } catch (error) {
      console.error('❌ Erreur lors de la sanitization XSS personnalisée:', error);
      next();
    }
  };
};

/**
 * Sanitizer pour les champs spécifiques (utile pour les champs qui nécessitent du HTML)
 * @param {string[]} fields - Champs à ne PAS sanitizer (ex: ['description', 'content'])
 */
const xssSanitizerSkipFields = (fields = []) => {
  return (req, res, next) => {
    try {
      const sanitizeValueSkipFields = (value, path = '') => {
        if (value === null || value === undefined) {
          return value;
        }

        // Vérifier si ce champ doit être ignoré
        const shouldSkip = fields.some(field => path.endsWith(`.${field}`) || path === field);

        if (typeof value === 'string') {
          if (shouldSkip) {
            return value; // Ne pas sanitizer ce champ
          }
          return DOMPurify.sanitize(value, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] });
        }

        if (Array.isArray(value)) {
          return value.map((item, index) => 
            sanitizeValueSkipFields(item, `${path}[${index}]`)
          );
        }

        if (typeof value === 'object') {
          const sanitized = {};
          for (const key in value) {
            if (value.hasOwnProperty(key)) {
              const newPath = path ? `${path}.${key}` : key;
              const sanitizedKey = typeof key === 'string' 
                ? DOMPurify.sanitize(key, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] })
                : key;
              sanitized[sanitizedKey] = sanitizeValueSkipFields(value[key], newPath);
            }
          }
          return sanitized;
        }

        return value;
      };

      if (req.body && typeof req.body === 'object') {
        req.body = sanitizeValueSkipFields(req.body);
      }
      if (req.query && typeof req.query === 'object') {
        req.query = sanitizeValueSkipFields(req.query);
      }
      if (req.params && typeof req.params === 'object') {
        req.params = sanitizeValueSkipFields(req.params);
      }
      next();
    } catch (error) {
      console.error('❌ Erreur lors de la sanitization XSS avec champs ignorés:', error);
      next();
    }
  };
};

module.exports = xssSanitizer;
module.exports.xssSanitizer = xssSanitizer;
module.exports.xssSanitizerCustom = xssSanitizerCustom;
module.exports.xssSanitizerSkipFields = xssSanitizerSkipFields;

