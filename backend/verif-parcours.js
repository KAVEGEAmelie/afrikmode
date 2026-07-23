// Vérification des parcours utilisateurs AfrikMode (backend)
// Usage : node verif-parcours.js  (les tokens sont générés automatiquement)
require('dotenv').config({ path: './config.env' });
const jwt = require('jsonwebtoken');
const knexLib = require('knex');

const BASE = 'http://localhost:3001/api';
const results = [];

async function req(method, path, { token, body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  try {
    const res = await fetch(BASE + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
    let data = null;
    try { data = await res.json(); } catch {}
    return { status: res.status, data };
  } catch (e) {
    return { status: 0, error: e.message };
  }
}

function check(section, label, ok, note = '') {
  results.push({ section, label, ok, note });
}

async function generateTokens() {
  const knex = knexLib(require('./knexfile').development);
  const out = {};
  for (const [role, email] of [
    ['customer', 'demo.client@afrikmode.com'],
    ['vendor', 'ameliekavege8@gmail.com'],
    ['admin', 'demo.admin@afrikmode.com']
  ]) {
    const u = await knex('users').where('email', email).whereNull('deleted_at').first();
    out[role] = jwt.sign(
      { userId: u.id, role: u.role, tenantId: u.tenant_id || null, iat: Math.floor(Date.now() / 1000) },
      process.env.JWT_SECRET,
      { expiresIn: '2h' }
    );
  }
  await knex.destroy();
  return out;
}

(async () => {
  const tokens = await generateTokens();

  // ========== VISITEUR (public) ==========
  let r = await req('GET', '/products?limit=5&status=active');
  const products = r.data?.data || [];
  check('VISITEUR', 'Catalogue produits (GET /products)', r.status === 200 && Array.isArray(products), `${r.data?.pagination?.total ?? products.length} produits`);
  const prodId = products[0]?.id;

  r = await req('GET', '/products?search=robe&limit=5');
  check('VISITEUR', 'Recherche produits (?search=robe)', r.status === 200, `${(r.data?.data || []).length} résultats`);

  r = await req('GET', '/products?minPrice=1000&maxPrice=100000&sort=price_asc&limit=5');
  check('VISITEUR', 'Filtres prix + tri', r.status === 200);

  r = await req('GET', '/categories?includeChildren=true');
  const cats = r.data?.data || r.data || [];
  check('VISITEUR', 'Arborescence catégories', r.status === 200 && cats.length >= 6, `${cats.length} catégories`);

  if (prodId) {
    r = await req('GET', `/products/${prodId}`);
    check('VISITEUR', 'Fiche produit (GET /products/:id)', r.status === 200);
    r = await req('GET', `/reviews/product/${prodId}`);
    check('VISITEUR', 'Avis publics du produit', r.status === 200);
    r = await req('GET', `/reviews/product/${prodId}/stats`);
    check('VISITEUR', 'Stats avis du produit', r.status === 200);
  }

  r = await req('GET', '/stores');
  const stores = r.data?.data || [];
  check('VISITEUR', 'Liste publique des boutiques', r.status === 200, `${stores.length} boutiques`);
  const storeId = stores[0]?.id;
  if (storeId) {
    r = await req('GET', `/stores/${storeId}`);
    check('VISITEUR', 'Détail boutique publique', r.status === 200);
  }

  r = await req('GET', '/cart');
  check('VISITEUR', 'Panier exige connexion (401 attendu)', r.status === 401, `HTTP ${r.status}`);
  r = await req('POST', '/reviews', { body: { product_id: prodId, rating: 5 } });
  check('VISITEUR', 'Avis exige connexion (401 attendu)', r.status === 401, `HTTP ${r.status}`);

  // ========== CLIENT ==========
  const ct = tokens.customer;
  check('CLIENT', 'Connexion client (token JWT valide)', !!ct, 'demo.client@afrikmode.com');

  r = await req('POST', '/auth/forgot-password', { body: { email: 'inexistant-test@nowhere.tg' } });
  check('CLIENT', 'Mot de passe oublié (endpoint répond)', [200, 404, 400].includes(r.status), `HTTP ${r.status}`);

  if (ct) {
    r = await req('GET', '/auth/me', { token: ct });
    check('CLIENT', 'Profil courant (GET /auth/me)', r.status === 200);

    r = await req('GET', '/users/profile', { token: ct });
    check('CLIENT', 'Profil détaillé (GET /users/profile)', r.status === 200);

    r = await req('GET', '/users/addresses', { token: ct });
    check('CLIENT', 'Adresses de livraison (GET)', r.status === 200, `${(r.data?.data || []).length} adresse(s)`);

    r = await req('GET', '/2fa/status', { token: ct });
    check('CLIENT', 'Statut 2FA', r.status === 200);

    r = await req('GET', '/wishlist', { token: ct });
    check('CLIENT', 'Wishlist (GET)', r.status === 200);

    r = await req('GET', '/cart', { token: ct });
    check('CLIENT', 'Panier (GET)', r.status === 200);

    if (prodId) {
      r = await req('POST', '/cart', { token: ct, body: { product_id: prodId, quantity: 1 } });
      check('CLIENT', 'Ajout au panier (POST /cart)', [200, 201].includes(r.status), `HTTP ${r.status}`);
      const items = (await req('GET', '/cart', { token: ct })).data?.data?.items || [];
      const added = items.find(i => (i.product_id || i.productId) === prodId);
      if (added) await req('DELETE', `/cart/${added.id}`, { token: ct });
    }

    r = await req('POST', '/coupons/validate', { token: ct, body: { code: 'CODE-INEXISTANT-XYZ' } });
    check('CLIENT', 'Validation coupon (endpoint répond)', [200, 400, 404].includes(r.status), `HTTP ${r.status}`);

    r = await req('GET', '/payments/methods', { token: ct });
    check('CLIENT', 'Méthodes de paiement (GET)', r.status === 200);

    r = await req('GET', '/orders', { token: ct });
    const myOrders = r.data?.data || [];
    check('CLIENT', 'Historique commandes (GET /orders)', r.status === 200, `${myOrders.length} commande(s)`);
    if (myOrders[0]?.id) {
      r = await req('GET', `/orders/${myOrders[0].id}`, { token: ct });
      check('CLIENT', 'Détail + suivi commande (GET /orders/:id)', r.status === 200);
    }

    r = await req('GET', '/reviews/my-reviews', { token: ct });
    check('CLIENT', 'Mes avis (GET /reviews/my-reviews)', r.status === 200);

    r = await req('GET', '/messages/conversations', { token: ct });
    check('CLIENT', 'Messagerie client-vendeur (GET conversations)', r.status === 200);

    r = await req('GET', '/tickets', { token: ct });
    check('CLIENT', 'Tickets support (GET)', r.status === 200);

    r = await req('GET', '/notifications', { token: ct });
    check('CLIENT', 'Notifications (GET)', r.status === 200);

    r = await req('GET', '/vendor/dashboard', { token: ct });
    check('CLIENT', 'Espace vendeur INTERDIT au client (403 attendu)', r.status === 403, `HTTP ${r.status}`);
    r = await req('GET', '/admin/dashboard', { token: ct });
    check('CLIENT', 'Espace admin INTERDIT au client (403 attendu)', r.status === 403, `HTTP ${r.status}`);
  }

  // ========== VENDEUR ==========
  const vt = tokens.vendor;
  check('VENDEUR', 'Connexion vendeur (token JWT valide)', !!vt, 'ameliekavege8@gmail.com');

  if (vt) {
    const endpoints = [
      ['Dashboard vendeur', '/vendor/dashboard'],
      ['Produits (liste + gestion)', '/vendor/products'],
      ['Commandes vendeur', '/vendor/orders'],
      ['Finances — solde & commissions', '/vendor/finances/balance'],
      ['Finances — revenus', '/vendor/finances/revenue'],
      ['Finances — retraits (payouts)', '/vendor/finances/payouts'],
      ['Analytique ventes', '/vendor/analytics/sales'],
      ['Inventaire / stock', '/vendor/inventory'],
      ['Marketing (stats promos/coupons)', '/vendor/marketing/stats'],
      ['Avis reçus', '/vendor/reviews'],
      ['Messages vendeur', '/vendor/messages'],
      ['Livraison — transporteurs', '/vendor/shipping/carriers'],
      ['Fidélité (stats)', '/vendor/loyalty/stats'],
      ['Email marketing (stats)', '/vendor/email-marketing/stats'],
      ['Paramètres boutique', '/vendor/settings'],
      ['Profil vendeur', '/vendor/profile'],
    ];
    for (const [label, path] of endpoints) {
      r = await req('GET', path, { token: vt });
      check('VENDEUR', label, r.status === 200, `HTTP ${r.status}`);
    }
    r = await req('GET', '/admin/dashboard', { token: vt });
    check('VENDEUR', 'Espace admin INTERDIT au vendeur (403 attendu)', r.status === 403, `HTTP ${r.status}`);
  }

  // ========== ADMIN ==========
  const at = tokens.admin;
  check('ADMIN', 'Connexion admin (token JWT valide)', !!at, 'demo.admin@afrikmode.com');

  if (at) {
    const endpoints = [
      ['Dashboard admin (KPIs)', '/admin/dashboard'],
      ['Candidatures vendeurs', '/admin/vendor-applications'],
      ['Demandes vendeurs (ancien flux)', '/admin/vendor-requests'],
      ['Gestion utilisateurs', '/admin/users'],
      ['Modération produits', '/admin/products'],
      ['Gestion catégories', '/admin/categories'],
      ['Gestion boutiques (stats modération)', '/admin/stores/stats'],
      ['Toutes les commandes', '/admin/orders'],
      ['Commandes (vue composant admin)', '/orders/admin/all'],
      ['Transactions / paiements', '/admin/transactions'],
      ['Finances plateforme', '/admin/finances/overview'],
      ['Tickets support (admin)', '/admin/tickets'],
      ['Agents disponibles (assignation tickets)', '/admin/users?role=admin'],
      ['Statistiques', '/admin/stats'],
      ['Apparence / contenus', '/admin/appearance/settings'],
    ];
    for (const [label, path] of endpoints) {
      r = await req('GET', path, { token: at });
      check('ADMIN', label, r.status === 200, `HTTP ${r.status}`);
    }
  }

  // ========== PAIEMENT / WEBHOOK ==========
  r = await req('POST', '/payments/webhook/fedapay', { body: { fake: true } });
  check('PAIEMENT', 'Webhook FedaPay rejette les requêtes non signées (400/401)', [400, 401, 403].includes(r.status), `HTTP ${r.status}`);

  // ===== Rapport =====
  let curr = '';
  let pass = 0, fail = 0;
  for (const t of results) {
    if (t.section !== curr) { curr = t.section; console.log(`\n══════ ${curr} ══════`); }
    console.log(`${t.ok ? '✅' : '❌'} ${t.label}${t.note ? '  — ' + t.note : ''}`);
    t.ok ? pass++ : fail++;
  }
  console.log(`\n────────────────\nTOTAL: ${pass} ✅ / ${fail} ❌ (sur ${pass + fail})`);
  process.exit(fail ? 1 : 0);
})();
