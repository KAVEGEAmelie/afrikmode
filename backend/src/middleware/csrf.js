/**
 * Middleware de protection CSRF (Cross-Site Request Forgery)
 * Utilise le pattern "Double Submit Cookie"
 *
 * Comment ça fonctionne:
 * 1. Le serveur génère un token CSRF et l'envoie au client dans un cookie
 * 2. Le client doit inclure ce token dans un header custom (X-CSRF-Token) pour les requêtes modifiantes
 * 3. Le serveur vérifie que le token du cookie correspond au token du header
 *
 * Attaque bloquée:
 * - Un site malveillant ne peut pas lire les cookies d'un autre domaine
 * - Il ne peut donc pas mettre le bon token dans le header
 */

const crypto = require('crypto');

/**
 * Génère un token CSRF sécurisé
 */
function generateCsrfToken() {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Middleware pour générer et envoyer le token CSRF
 * À utiliser sur toutes les routes qui retournent des vues ou la page d'accueil
 */
function setCsrfToken(req, res, next) {
  // Générer un nouveau token si absent
  if (!req.cookies || !req.cookies['XSRF-TOKEN']) {
    const token = generateCsrfToken();

    // Définir le cookie CSRF
    res.cookie('XSRF-TOKEN', token, {
      httpOnly: false, // IMPORTANT: Doit être false pour que le JS puisse le lire
      secure: process.env.NODE_ENV === 'production', // HTTPS seulement en prod
      sameSite: 'strict', // Protection contre CSRF
      maxAge: 24 * 60 * 60 * 1000 // 24 heures
    });
  }

  next();
}

/**
 * Middleware pour vérifier le token CSRF
 * À utiliser sur toutes les routes POST, PUT, DELETE, PATCH
 */
function verifyCsrfToken(req, res, next) {
  // Méthodes à protéger
  const methodsToProtect = ['POST', 'PUT', 'DELETE', 'PATCH'];

  if (!methodsToProtect.includes(req.method)) {
    return next();
  }

  // Liste blanche de routes à exclure de la vérification CSRF
  const excludedPaths = [
    '/api/v1/auth/login',        // Login initial
    '/api/v1/auth/register',     // Enregistrement initial
    '/api/v1/webhooks',          // Webhooks de paiement (ont leur propre validation)
    '/api/v1/payments/webhook'   // Webhooks de paiement
  ];

  // Vérifier si la route est exclue
  const isExcluded = excludedPaths.some(path => req.path.startsWith(path));
  if (isExcluded) {
    return next();
  }

  // Récupérer le token du cookie
  const cookieToken = req.cookies ? req.cookies['XSRF-TOKEN'] : null;

  // Récupérer le token du header (compatible avec Angular, React, Vue)
  const headerToken = req.headers['x-csrf-token'] ||
                      req.headers['x-xsrf-token'] ||
                      req.body._csrf;

  // Vérifier que les deux tokens existent
  if (!cookieToken || !headerToken) {
    return res.status(403).json({
      success: false,
      message: 'Token CSRF manquant',
      code: 'CSRF_TOKEN_MISSING',
      details: {
        cookiePresent: !!cookieToken,
        headerPresent: !!headerToken,
        hint: 'Incluez le header X-CSRF-Token avec la valeur du cookie XSRF-TOKEN'
      }
    });
  }

  // Vérifier que les tokens correspondent (timing-safe comparison)
  if (!crypto.timingSafeEqual(Buffer.from(cookieToken), Buffer.from(headerToken))) {
    return res.status(403).json({
      success: false,
      message: 'Token CSRF invalide',
      code: 'CSRF_TOKEN_INVALID'
    });
  }

  // Token valide, continuer
  next();
}

/**
 * Endpoint pour obtenir un nouveau token CSRF
 * GET /api/csrf-token
 */
function getCsrfToken(req, res) {
  const token = req.cookies['XSRF-TOKEN'] || generateCsrfToken();

  // Définir/mettre à jour le cookie
  res.cookie('XSRF-TOKEN', token, {
    httpOnly: false,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 24 * 60 * 60 * 1000
  });

  res.json({
    success: true,
    csrfToken: token,
    message: 'Token CSRF généré. Incluez-le dans le header X-CSRF-Token pour les requêtes POST/PUT/DELETE'
  });
}

module.exports = {
  setCsrfToken,
  verifyCsrfToken,
  getCsrfToken,
  generateCsrfToken
};
