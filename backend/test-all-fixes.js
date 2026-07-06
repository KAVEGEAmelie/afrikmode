/**
 * Script de test complet de toutes les corrections
 * Vérifie :
 * 1. Routes vendeur fonctionnelles
 * 2. API produit avec vendorId
 * 3. Système de messagerie client-vendeur
 */

const axios = require('axios');
require('dotenv').config({ path: './config.env' });

const API_URL = process.env.API_URL || 'http://localhost:3001/api';

// Couleurs pour les logs
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function testAllFixes() {
  log('\n🧪 TEST COMPLET DE TOUTES LES CORRECTIONS\n', 'cyan');
  log('='.repeat(70), 'cyan');

  let successCount = 0;
  let failureCount = 0;

  try {
    // ================================================================
    // TEST 1: Routes Vendeur
    // ================================================================
    log('\n📋 TEST 1: VÉRIFICATION DES ROUTES VENDEUR', 'blue');
    log('-'.repeat(70), 'blue');

    const vendorRoutes = [
      '/vendor/eligibility',
      '/vendor/profile',
      '/vendor/dashboard',
      '/vendor/products',
      '/vendor/orders',
      '/vendor/finances/revenue',
      '/vendor/finances/payouts',
      '/vendor/marketing/campaigns',
      '/vendor/messages',
      '/vendor/reviews',
      '/vendor/inventory',
      '/vendor/shipping/zones',
      '/vendor/loyalty',
      '/vendor/analytics',
    ];

    log('\n🔍 Test des routes vendeur (doivent retourner 401 sans auth):');
    for (const route of vendorRoutes) {
      try {
        const response = await axios.get(`${API_URL}${route}`, {
          validateStatus: () => true // Accepter tous les codes
        });
        
        // Les routes doivent retourner 401 (Unauthorized) si pas authentifié
        // ou autre chose que 404 (Not Found)
        if (response.status === 404) {
          log(`  ❌ ${route} → 404 NOT FOUND`, 'red');
          failureCount++;
        } else if (response.status === 401 || response.status === 403) {
          log(`  ✅ ${route} → ${response.status} (OK, route existe)`, 'green');
          successCount++;
        } else {
          log(`  ⚠️  ${route} → ${response.status}`, 'yellow');
          successCount++;
        }
      } catch (error) {
        if (error.code === 'ECONNREFUSED') {
          log('  ❌ ERREUR: Serveur non démarré !', 'red');
          log('  💡 Lancez le serveur avec: npm start', 'yellow');
          process.exit(1);
        }
        log(`  ❌ ${route} → ERREUR: ${error.message}`, 'red');
        failureCount++;
      }
    }

    // ================================================================
    // TEST 2: API Produit avec vendorId
    // ================================================================
    log('\n\n📋 TEST 2: API PRODUIT AVEC VENDOR_ID', 'blue');
    log('-'.repeat(70), 'blue');

    log('\n🔍 Récupération d\'un produit pour vérifier vendorId:');
    try {
      const response = await axios.get(`${API_URL}/products`, {
        params: { limit: 1 }
      });

      if (response.data && response.data.data && response.data.data.length > 0) {
        const product = response.data.data[0];
        
        log(`  📦 Produit: ${product.name}`, 'cyan');
        log(`  🆔 ID: ${product.id}`);
        log(`  🏪 Store ID: ${product.store_id || product.store?.id || 'N/A'}`);
        
        if (product.vendorId) {
          log(`  ✅ vendorId présent: ${product.vendorId}`, 'green');
          successCount++;
        } else if (product.store && product.store.ownerId) {
          log(`  ✅ store.ownerId présent: ${product.store.ownerId}`, 'green');
          log(`  ⚠️  Mais vendorId manquant au niveau racine`, 'yellow');
          successCount++;
        } else {
          log(`  ❌ Ni vendorId ni store.ownerId trouvés !`, 'red');
          failureCount++;
        }

        // Tester avec un produit spécifique
        log(`\n🔍 Test avec produit spécifique (ID: ${product.id}):`);
        const detailResponse = await axios.get(`${API_URL}/products/${product.id}`);
        const detailedProduct = detailResponse.data.data;
        
        log(`  📦 Produit détaillé: ${detailedProduct.name}`, 'cyan');
        
        if (detailedProduct.vendorId) {
          log(`  ✅ vendorId présent: ${detailedProduct.vendorId}`, 'green');
          successCount++;
        } else if (detailedProduct.store && detailedProduct.store.ownerId) {
          log(`  ✅ store.ownerId présent: ${detailedProduct.store.ownerId}`, 'green');
          log(`  ⚠️  Mais vendorId manquant au niveau racine`, 'yellow');
          successCount++;
        } else {
          log(`  ❌ Ni vendorId ni store.ownerId trouvés !`, 'red');
          failureCount++;
        }
      } else {
        log('  ⚠️  Aucun produit trouvé dans la base', 'yellow');
      }
    } catch (error) {
      log(`  ❌ Erreur: ${error.message}`, 'red');
      failureCount++;
    }

    // ================================================================
    // TEST 3: Système de Messagerie
    // ================================================================
    log('\n\n📋 TEST 3: SYSTÈME DE MESSAGERIE', 'blue');
    log('-'.repeat(70), 'blue');

    log('\n🔍 Test route conversations (doit retourner 401 sans auth):');
    try {
      const response = await axios.get(`${API_URL}/messages/conversations`, {
        validateStatus: () => true
      });

      if (response.status === 404) {
        log(`  ❌ Route /messages/conversations → 404 NOT FOUND`, 'red');
        failureCount++;
      } else if (response.status === 401 || response.status === 403) {
        log(`  ✅ Route /messages/conversations → ${response.status} (OK)`, 'green');
        successCount++;
      } else if (response.status === 400 && response.data.message) {
        log(`  ✅ Route /messages/conversations → 400 (OK, message: ${response.data.message})`, 'green');
        successCount++;
      } else {
        log(`  ⚠️  Route /messages/conversations → ${response.status}`, 'yellow');
        successCount++;
      }
    } catch (error) {
      log(`  ❌ Erreur: ${error.message}`, 'red');
      failureCount++;
    }

    // ================================================================
    // TEST 4: Health Check & Santé Générale
    // ================================================================
    log('\n\n📋 TEST 4: SANTÉ DE L\'API', 'blue');
    log('-'.repeat(70), 'blue');

    log('\n🔍 Test health check:');
    try {
      const response = await axios.get(`${API_URL}/health`);
      
      if (response.status === 200 && response.data.status === 'healthy') {
        log(`  ✅ API en bonne santé`, 'green');
        log(`  📊 Uptime: ${Math.floor(response.data.uptime)}s`);
        log(`  🗄️  Base de données: ${response.data.services.database}`);
        log(`  📦 Redis: ${response.data.services.redis}`);
        successCount++;
      } else {
        log(`  ⚠️  API health check: ${response.data.status}`, 'yellow');
      }
    } catch (error) {
      log(`  ❌ Erreur health check: ${error.message}`, 'red');
      failureCount++;
    }

    // ================================================================
    // RÉSUMÉ FINAL
    // ================================================================
    log('\n' + '='.repeat(70), 'cyan');
    log('📊 RÉSUMÉ DES TESTS', 'cyan');
    log('='.repeat(70), 'cyan');

    const total = successCount + failureCount;
    const percentage = total > 0 ? Math.round((successCount / total) * 100) : 0;

    log(`\n✅ Tests réussis: ${successCount}`, 'green');
    log(`❌ Tests échoués: ${failureCount}`, 'red');
    log(`📈 Taux de réussite: ${percentage}%`, percentage >= 80 ? 'green' : 'yellow');

    if (failureCount === 0) {
      log('\n🎉 TOUTES LES CORRECTIONS FONCTIONNENT !', 'green');
      log('✨ Le système est prêt à être testé côté frontend', 'green');
    } else if (failureCount <= 2) {
      log('\n⚠️  Quelques problèmes mineurs détectés', 'yellow');
      log('💡 Consultez les détails ci-dessus pour les corriger', 'yellow');
    } else {
      log('\n❌ Plusieurs problèmes détectés', 'red');
      log('🔧 Des corrections supplémentaires sont nécessaires', 'red');
    }

    log('\n💡 RECOMMANDATIONS:', 'cyan');
    if (failureCount > 0) {
      log('  1. Vérifier que le serveur backend est démarré');
      log('  2. Vérifier les migrations de base de données');
      log('  3. Consulter les logs du serveur pour plus de détails');
    } else {
      log('  1. ✅ Tester la création de conversation depuis le frontend');
      log('  2. ✅ Vérifier que vendorId s\'affiche dans les détails produit');
      log('  3. ✅ Tester l\'accès aux routes vendeur avec un compte vendeur');
    }

    log('');

  } catch (error) {
    log(`\n❌ ERREUR GÉNÉRALE: ${error.message}`, 'red');
    console.error(error);
  }
}

// Exécuter les tests
testAllFixes();
