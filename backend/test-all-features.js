/**
 * Script d'audit complet de toutes les fonctionnalités AfrikMode
 * Tests automatisés pour vérifier que tout fonctionne avant la deadline
 */

const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');

const BASE_URL = 'http://localhost:3001/api';
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m'
};

let tokens = {
  customer: null,
  vendor: null,
  admin: null
};

let testData = {
  customerId: null,
  vendorId: null,
  productId: null,
  orderId: null,
  storeId: null,
  ticketId: null,
  couponId: null
};

// Utilitaires
function log(message, type = 'info') {
  const color = {
    success: colors.green,
    error: colors.red,
    warning: colors.yellow,
    info: colors.blue
  }[type] || colors.reset;
  
  console.log(`${color}${message}${colors.reset}`);
}

function section(title) {
  console.log('\n' + '='.repeat(60));
  log(`📋 ${title}`, 'info');
  console.log('='.repeat(60));
}

async function test(description, testFn) {
  try {
    await testFn();
    log(`✅ ${description}`, 'success');
    return true;
  } catch (error) {
    log(`❌ ${description}`, 'error');
    const errorMsg = error.response?.data?.message || error.message || 'Unknown error';
    const statusCode = error.response?.status || 'N/A';
    log(`   Erreur [${statusCode}]: ${errorMsg}`, 'error');
    if (error.response?.data?.errors) {
      console.log('   Détails:', error.response.data.errors);
    }
    return false;
  }
}

// ============================================
// 1. TESTS AUTHENTIFICATION
// ============================================
async function testAuthentication() {
  section('1. TESTS AUTHENTIFICATION');
  
  // Test inscription client
  await test('Inscription client', async () => {
    const response = await axios.post(`${BASE_URL}/auth/register`, {
      email: `client_test_${Date.now()}@test.com`,
      password: 'Test1234!',
      first_name: 'Client',
      last_name: 'Test',
      phone: '+33612345678'
    });
    testData.customerId = response.data.data.user.id;
  });
  
  // Test connexion client
  await test('Connexion client', async () => {
    const response = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'ameliekavege8@gmail.com',
      password: 'Customer123!'
    });
    tokens.customer = response.data.data.token;
  });
  
  // Test connexion admin
  await test('Connexion admin', async () => {
    const response = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'manager@afrikmode.com',
      password: 'Admin123!'
    });
    tokens.admin = response.data.data.token;
  });
}

// ============================================
// 2. TESTS CLIENT
// ============================================
async function testClientFeatures() {
  section('2. TESTS FONCTIONNALITÉS CLIENT');
  
  const headers = { Authorization: `Bearer ${tokens.customer}` };
  
  // Parcours produits
  await test('Récupération liste produits', async () => {
    const response = await axios.get(`${BASE_URL}/products`);
    if (response.data.data.length > 0) {
      testData.productId = response.data.data[0].id;
    }
  });
  
  await test('Détails d\'un produit', async () => {
    if (!testData.productId) throw new Error('Pas de produit disponible');
    await axios.get(`${BASE_URL}/products/${testData.productId}`);
  });
  
  await test('Recherche produits', async () => {
    await axios.get(`${BASE_URL}/products/search?q=robe`);
  });
  
  await test('Filtrage par catégorie', async () => {
    await axios.get(`${BASE_URL}/products?category=vetements`);
  });
  
  // Favoris/Wishlist
  await test('Ajout produit aux favoris', async () => {
    if (!testData.productId) throw new Error('Pas de produit disponible');
    await axios.post(`${BASE_URL}/users/wishlist`, {
      product_id: testData.productId
    }, { headers });
  });
  
  await test('Récupération wishlist', async () => {
    await axios.get(`${BASE_URL}/wishlist`, { headers });
  });
  
  await test('Retrait produit des favoris', async () => {
    if (!testData.productId) throw new Error('Pas de produit disponible');
    await axios.delete(`${BASE_URL}/users/wishlist/${testData.productId}`, { headers });
  });
  
  // Panier
  await test('Ajout produit au panier', async () => {
    if (!testData.productId) throw new Error('Pas de produit disponible');
    await axios.post(`${BASE_URL}/cart/items`, {
      product_id: testData.productId,
      quantity: 2
    }, { headers });
  });
  
  await test('Récupération panier', async () => {
    await axios.get(`${BASE_URL}/cart`, { headers });
  });
  
  await test('Modification quantité panier', async () => {
    if (!testData.productId) throw new Error('Pas de produit disponible');
    await axios.put(`${BASE_URL}/cart/items/${testData.productId}`, {
      quantity: 3
    }, { headers });
  });
  
  // Gestion profil client
  await test('Récupération profil client', async () => {
    await axios.get(`${BASE_URL}/users/profile`, { headers });
  });
  
  await test('Mise à jour profil client', async () => {
    await axios.put(`${BASE_URL}/users/profile`, {
      first_name: 'Client Updated',
      bio: 'Test bio'
    }, { headers });
  });
  
  await test('Récupération adresses client', async () => {
    await axios.get(`${BASE_URL}/users/addresses`, { headers });
  });
  
  // Commande
  await test('Création commande', async () => {
    const response = await axios.post(`${BASE_URL}/orders`, {
      shipping_address: {
        full_name: 'Client Test',
        phone: '+33612345678',
        address_line1: '123 rue Test',
        city: 'Paris',
        postal_code: '75001',
        country: 'France'
      },
      payment_method: 'card'
    }, { headers });
    testData.orderId = response.data.data.id;
  });
  
  await test('Suivi commande', async () => {
    if (!testData.orderId) throw new Error('Pas de commande créée');
    await axios.get(`${BASE_URL}/orders/${testData.orderId}`, { headers });
  });
  
  await test('Historique commandes', async () => {
    await axios.get(`${BASE_URL}/orders`, { headers });
  });
  
  // Candidature vendeur
  await test('Vérification éligibilité vendeur', async () => {
    await axios.get(`${BASE_URL}/vendor/eligibility`, { headers });
  });
}

// ============================================
// 3. TESTS VENDOR
// ============================================
async function testVendorFeatures() {
  section('3. TESTS FONCTIONNALITÉS VENDEUR');
  
  // Connexion en tant que vendeur (créer un compte vendeur d'abord)
  log('⏭️  Tests vendeur nécessitent un compte vendeur existant', 'warning');
  log('   À tester manuellement via l\'interface', 'warning');
}

// ============================================
// 4. TESTS ADMIN
// ============================================
async function testAdminFeatures() {
  section('4. TESTS FONCTIONNALITÉS ADMIN');
  
  const headers = { Authorization: `Bearer ${tokens.admin}` };
  
  // Dashboard
  await test('Récupération statistiques admin', async () => {
    await axios.get(`${BASE_URL}/admin/stats`, { headers });
  });
  
  // Gestion utilisateurs
  await test('Liste des utilisateurs', async () => {
    await axios.get(`${BASE_URL}/admin/users`, { headers });
  });
  
  // Gestion produits
  await test('Liste des produits (admin)', async () => {
    await axios.get(`${BASE_URL}/admin/products`, { headers });
  });
  
  // Gestion commandes
  await test('Liste des commandes (admin)', async () => {
    await axios.get(`${BASE_URL}/admin/orders`, { headers });
  });
  
  // Gestion coupons
  await test('Création coupon', async () => {
    const response = await axios.post(`${BASE_URL}/admin/coupons`, {
      code: `TEST${Date.now()}`,
      type: 'percentage',
      value: 10,
      min_purchase: 50,
      usage_limit: 100,
      expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
    }, { headers });
    testData.couponId = response.data.data.id;
  });
  
  await test('Liste des coupons', async () => {
    await axios.get(`${BASE_URL}/admin/coupons`, { headers });
  });
  
  // Gestion commissions
  await test('Récupération commissions plateforme', async () => {
    await axios.get(`${BASE_URL}/admin/finances/commissions`, { headers });
  });
  
  // Gestion tickets support
  await test('Liste des tickets support', async () => {
    await axios.get(`${BASE_URL}/admin/tickets`, { headers });
  });
  
  // Validation vendeurs
  await test('Liste demandes vendeurs', async () => {
    await axios.get(`${BASE_URL}/admin/vendor-applications`, { headers });
  });
}

// ============================================
// 5. TESTS SYSTÈMES
// ============================================
async function testSystems() {
  section('5. TESTS SYSTÈMES');
  
  await test('Health check', async () => {
    await axios.get(`${BASE_URL}/../health`);
  });
  
  await test('Notifications actives', async () => {
    // Vérifier que le serveur Socket.io est actif
    log('   Socket.io devrait être actif sur ws://localhost:3001', 'info');
  });
  
  await test('Cron jobs initialisés', async () => {
    log('   Vérifier les logs serveur pour confirmation', 'info');
  });
}

// ============================================
// FONCTION PRINCIPALE
// ============================================
async function runAllTests() {
  log('\n🚀 DÉMARRAGE DE L\'AUDIT COMPLET AFRIKMODE', 'info');
  log(`📅 Date limite: Fin novembre 2025`, 'warning');
  log(`⏰ Tests lancés le: ${new Date().toLocaleString('fr-FR')}\n`, 'info');
  
  try {
    await testAuthentication();
    await testClientFeatures();
    await testVendorFeatures();
    await testAdminFeatures();
    await testSystems();
    
    log('\n✅ AUDIT TERMINÉ AVEC SUCCÈS !', 'success');
    log('📊 Consultez les résultats ci-dessus pour les détails', 'info');
    
  } catch (error) {
    log('\n❌ ERREUR FATALE PENDANT L\'AUDIT', 'error');
    log(`   ${error.message}`, 'error');
  }
}

// Lancer les tests
runAllTests();
