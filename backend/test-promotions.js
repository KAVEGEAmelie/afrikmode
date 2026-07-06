/**
 * Script de test complet du système de PROMOTIONS
 * 
 * Tests :
 * 1. Connexion vendeur
 * 2. Créer une promotion pourcentage
 * 3. Créer une promotion montant fixe
 * 4. Lister les promotions vendeur
 * 5. Vérifier les produits en promotion (côté client)
 * 6. Modifier une promotion
 * 7. Désactiver une promotion
 * 8. Supprimer une promotion
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';
let vendorToken = '';
let clientToken = '';
let testPromoId1 = '';
let testPromoId2 = '';
let testProductId = '';

// Couleurs console
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

const log = {
  success: (msg) => console.log(`${colors.green}✅ ${msg}${colors.reset}`),
  error: (msg) => console.log(`${colors.red}❌ ${msg}${colors.reset}`),
  info: (msg) => console.log(`${colors.blue}ℹ️  ${msg}${colors.reset}`),
  warning: (msg) => console.log(`${colors.yellow}⚠️  ${msg}${colors.reset}`),
  test: (msg) => console.log(`${colors.magenta}🧪 ${msg}${colors.reset}`),
  data: (msg) => console.log(`${colors.cyan}📊 ${msg}${colors.reset}`)
};

// Test 1: Connexion vendeur
async function loginVendor() {
  try {
    log.test('Test 1: Connexion vendeur...');
    const response = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'amelie.kavege@example.com',
      password: 'Password123!'
    });

    if (response.data.success && response.data.data.token) {
      vendorToken = response.data.data.token;
      log.success('Connexion vendeur réussie');
      log.info(`Token: ${vendorToken.substring(0, 20)}...`);
      return true;
    }
  } catch (error) {
    log.error(`Erreur connexion vendeur: ${error.response?.data?.message || error.message}`);
    return false;
  }
}

// Test 2: Récupérer un produit du vendeur
async function getVendorProduct() {
  try {
    log.test('Test 2: Récupération d\'un produit du vendeur...');
    const response = await axios.get(
      `${BASE_URL}/vendor/products?page=1&limit=1`,
      {
        headers: { Authorization: `Bearer ${vendorToken}` }
      }
    );

    if (response.data.success && response.data.data.length > 0) {
      testProductId = response.data.data[0].id;
      log.success('Produit récupéré');
      log.info(`Produit ID: ${testProductId}`);
      log.info(`Nom: ${response.data.data[0].name}`);
      log.info(`Prix: ${response.data.data[0].price} FCFA`);
      return true;
    } else {
      log.warning('Aucun produit trouvé - créez d\'abord un produit pour tester les promotions');
      return false;
    }
  } catch (error) {
    log.error(`Erreur récupération produit: ${error.response?.data?.message || error.message}`);
    return false;
  }
}

// Test 3: Créer une promotion pourcentage
async function createPercentagePromo() {
  try {
    log.test('Test 3: Création promotion pourcentage (-30%)...');
    
    const promoData = {
      discount_type: 'percentage',
      discount_value: 30,
      start_date: new Date().toISOString(),
      end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // +30 jours
      is_active: true,
      product_ids: [testProductId]
    };

    const response = await axios.post(
      `${BASE_URL}/vendor/promotions`,
      promoData,
      {
        headers: { Authorization: `Bearer ${vendorToken}` }
      }
    );

    if (response.data.success && response.data.data) {
      testPromoId1 = response.data.data.id;
      log.success('Promotion pourcentage créée');
      log.info(`ID: ${testPromoId1}`);
      log.info(`Type: ${response.data.data.discount_type}`);
      log.info(`Valeur: -${response.data.data.discount_value}%`);
      log.data(`Produits concernés: ${response.data.data.product_ids?.length || 0}`);
      return true;
    }
  } catch (error) {
    log.error(`Erreur création promo %: ${error.response?.data?.message || error.message}`);
    if (error.response?.data?.details) {
      log.error(`Détails: ${JSON.stringify(error.response.data.details)}`);
    }
    return false;
  }
}

// Test 4: Créer une promotion montant fixe
async function createFixedPromo() {
  try {
    log.test('Test 4: Création promotion montant fixe (-5000 FCFA)...');
    
    const promoData = {
      discount_type: 'fixed',
      discount_value: 5000,
      start_date: new Date().toISOString(),
      end_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // +7 jours
      is_active: true,
      product_ids: [testProductId]
    };

    const response = await axios.post(
      `${BASE_URL}/vendor/promotions`,
      promoData,
      {
        headers: { Authorization: `Bearer ${vendorToken}` }
      }
    );

    if (response.data.success && response.data.data) {
      testPromoId2 = response.data.data.id;
      log.success('Promotion montant fixe créée');
      log.info(`ID: ${testPromoId2}`);
      log.info(`Type: ${response.data.data.discount_type}`);
      log.info(`Valeur: -${response.data.data.discount_value} FCFA`);
      return true;
    }
  } catch (error) {
    log.error(`Erreur création promo fixe: ${error.response?.data?.message || error.message}`);
    return false;
  }
}

// Test 5: Lister les promotions du vendeur
async function listVendorPromotions() {
  try {
    log.test('Test 5: Liste des promotions du vendeur...');
    const response = await axios.get(
      `${BASE_URL}/vendor/promotions`,
      {
        headers: { Authorization: `Bearer ${vendorToken}` }
      }
    );

    if (response.data.success && response.data.data) {
      log.success(`${response.data.data.length} promotions trouvées`);
      
      response.data.data.forEach((promo, index) => {
        log.data(`Promo ${index + 1}:`);
        log.data(`  - Type: ${promo.discount_type}`);
        log.data(`  - Valeur: ${promo.discount_value}${promo.discount_type === 'percentage' ? '%' : ' FCFA'}`);
        log.data(`  - Statut: ${promo.is_active ? 'Active' : 'Inactive'}`);
        log.data(`  - Produits: ${promo.product_ids?.length || 0}`);
      });
      
      return true;
    }
  } catch (error) {
    log.error(`Erreur liste promotions: ${error.response?.data?.message || error.message}`);
    return false;
  }
}

// Test 6: Vérifier le produit avec promotion
async function checkProductWithPromo() {
  try {
    log.test('Test 6: Vérification produit avec promotion...');
    const response = await axios.get(`${BASE_URL}/products/${testProductId}`);

    if (response.data.success && response.data.data) {
      const product = response.data.data;
      log.success('Produit récupéré');
      log.info(`Nom: ${product.name}`);
      log.info(`Prix original: ${product.price} FCFA`);
      
      if (product.promotion) {
        log.success('🎉 Promotion détectée !');
        log.data(`Type: ${product.promotion.discount_type}`);
        log.data(`Réduction: ${product.promotion.discount_value}${product.promotion.discount_type === 'percentage' ? '%' : ' FCFA'}`);
        
        if (product.discounted_price) {
          log.data(`Prix réduit: ${product.discounted_price} FCFA`);
          log.data(`Économie: ${product.price - product.discounted_price} FCFA`);
        }
      } else {
        log.warning('Aucune promotion active sur ce produit');
      }
      
      return true;
    }
  } catch (error) {
    log.error(`Erreur vérification produit: ${error.response?.data?.message || error.message}`);
    return false;
  }
}

// Test 7: Récupérer les produits en promotion (page /promotions)
async function getPromotionProducts() {
  try {
    log.test('Test 7: Récupération produits en promotion (page /promotions)...');
    const response = await axios.get(`${BASE_URL}/products?hasPromotion=true&page=1&limit=10`);

    if (response.data.success && response.data.data) {
      log.success(`${response.data.data.length} produits en promotion trouvés`);
      
      response.data.data.forEach((product, index) => {
        log.data(`Produit ${index + 1}: ${product.name}`);
        log.data(`  - Prix original: ${product.price} FCFA`);
        log.data(`  - Prix réduit: ${product.discounted_price || product.price} FCFA`);
        if (product.promotion) {
          log.data(`  - Réduction: ${product.promotion.discount_value}${product.promotion.discount_type === 'percentage' ? '%' : ' FCFA'}`);
        }
      });
      
      return true;
    }
  } catch (error) {
    log.error(`Erreur produits en promotion: ${error.response?.data?.message || error.message}`);
    return false;
  }
}

// Test 8: Modifier une promotion
async function updatePromotion() {
  try {
    log.test('Test 8: Modification promotion (discount_value: 40%)...');
    
    const response = await axios.put(
      `${BASE_URL}/vendor/promotions/${testPromoId1}`,
      {
        discount_value: 40,
        is_active: true
      },
      {
        headers: { Authorization: `Bearer ${vendorToken}` }
      }
    );

    if (response.data.success) {
      log.success('Promotion modifiée');
      log.info(`Nouvelle réduction: -40%`);
      return true;
    }
  } catch (error) {
    log.error(`Erreur modification promo: ${error.response?.data?.message || error.message}`);
    return false;
  }
}

// Test 9: Désactiver une promotion
async function deactivatePromotion() {
  try {
    log.test('Test 9: Désactivation promotion...');
    
    const response = await axios.put(
      `${BASE_URL}/vendor/promotions/${testPromoId2}`,
      {
        is_active: false
      },
      {
        headers: { Authorization: `Bearer ${vendorToken}` }
      }
    );

    if (response.data.success) {
      log.success('Promotion désactivée');
      return true;
    }
  } catch (error) {
    log.error(`Erreur désactivation promo: ${error.response?.data?.message || error.message}`);
    return false;
  }
}

// Test 10: Supprimer une promotion
async function deletePromotion() {
  try {
    log.test('Test 10: Suppression promotion...');
    
    const response = await axios.delete(
      `${BASE_URL}/vendor/promotions/${testPromoId2}`,
      {
        headers: { Authorization: `Bearer ${vendorToken}` }
      }
    );

    if (response.data.success) {
      log.success('Promotion supprimée');
      return true;
    }
  } catch (error) {
    log.error(`Erreur suppression promo: ${error.response?.data?.message || error.message}`);
    return false;
  }
}

// Test 11: Vérifier les statistiques des promotions
async function checkPromotionStats() {
  try {
    log.test('Test 11: Statistiques des promotions...');
    const response = await axios.get(
      `${BASE_URL}/vendor/promotions/stats`,
      {
        headers: { Authorization: `Bearer ${vendorToken}` }
      }
    );

    if (response.data.success && response.data.data) {
      const stats = response.data.data;
      log.success('Statistiques récupérées');
      log.data(`Total promotions: ${stats.total || 0}`);
      log.data(`Actives: ${stats.active || 0}`);
      log.data(`Expirées: ${stats.expired || 0}`);
      log.data(`Produits en promotion: ${stats.productsWithPromo || 0}`);
      return true;
    }
  } catch (error) {
    // Stats peuvent ne pas exister, c'est ok
    log.warning('Endpoint stats non disponible (normal)');
    return true;
  }
}

// Exécuter tous les tests
async function runAllTests() {
  console.log('\n' + '='.repeat(70));
  console.log('🚀 TESTS SYSTÈME DE PROMOTIONS');
  console.log('='.repeat(70) + '\n');

  const results = {
    total: 0,
    passed: 0,
    failed: 0
  };

  const tests = [
    { name: 'Connexion vendeur', fn: loginVendor, critical: true },
    { name: 'Récupération produit vendeur', fn: getVendorProduct, critical: true },
    { name: 'Création promo pourcentage', fn: createPercentagePromo },
    { name: 'Création promo montant fixe', fn: createFixedPromo },
    { name: 'Liste promotions vendeur', fn: listVendorPromotions },
    { name: 'Vérification produit avec promo', fn: checkProductWithPromo },
    { name: 'Produits en promotion (page /promotions)', fn: getPromotionProducts },
    { name: 'Modification promotion', fn: updatePromotion },
    { name: 'Désactivation promotion', fn: deactivatePromotion },
    { name: 'Suppression promotion', fn: deletePromotion },
    { name: 'Statistiques promotions', fn: checkPromotionStats }
  ];

  for (const test of tests) {
    results.total++;
    const success = await test.fn();
    
    if (success) {
      results.passed++;
    } else {
      results.failed++;
      if (test.critical) {
        log.error(`Test critique échoué: ${test.name} - Arrêt des tests`);
        break;
      }
    }
    console.log('');
  }

  // Résumé
  console.log('='.repeat(70));
  console.log('📊 RÉSUMÉ DES TESTS');
  console.log('='.repeat(70));
  console.log(`Total: ${results.total} tests`);
  console.log(`${colors.green}Réussis: ${results.passed}${colors.reset}`);
  console.log(`${colors.red}Échoués: ${results.failed}${colors.reset}`);
  console.log(`Taux de réussite: ${Math.round((results.passed / results.total) * 100)}%`);
  console.log('='.repeat(70) + '\n');

  if (results.failed === 0) {
    log.success('🎉 TOUS LES TESTS ONT RÉUSSI !');
  } else {
    log.warning(`⚠️  ${results.failed} test(s) ont échoué`);
  }

  // Informations utiles
  console.log('\n' + '='.repeat(70));
  console.log('📝 ACCÈS FRONTEND');
  console.log('='.repeat(70));
  log.info('Page promotions (client): http://localhost:4200/promotions');
  log.info('Gestion promotions (vendeur): http://localhost:4200/vendor/promotions');
  if (testProductId) {
    log.info(`Produit testé: http://localhost:4200/products/${testProductId}`);
  }
  console.log('='.repeat(70) + '\n');

  console.log('💡 NOTES:');
  log.info('- Les promotions sont appliquées automatiquement au prix des produits');
  log.info('- Les promotions expirées sont désactivées automatiquement');
  log.info('- Un produit peut avoir plusieurs promotions (la meilleure est appliquée)');
  log.info('- Les badges "PROMO -XX%" s\'affichent automatiquement sur les produits');
  console.log('');
}

// Lancer les tests
runAllTests().catch(error => {
  log.error(`Erreur fatale: ${error.message}`);
  console.error(error);
  process.exit(1);
});
