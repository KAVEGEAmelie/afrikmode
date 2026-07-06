/**
 * 🧪 Test du système de simulation de paiement complet
 *
 * Ce script teste l'intégration complète frontend-backend :
 * 1. Création d'un paiement simulé
 * 2. Polling du statut en temps réel
 * 3. Vérification de la finalisation
 */

const axios = require('axios');

const API_URL = 'http://localhost:3001/api';

// Couleurs pour le terminal
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

// Simuler une authentification (normalement on ferait login d'abord)
let authToken = null;
let currentUserId = null;

/**
 * Étape 1 : Créer un compte de test
 */
async function createTestUser() {
  log('\n📝 Étape 1 : Création d\'un compte de test...', 'cyan');

  const testEmail = `test-${Date.now()}@afrikmode.test`;
  const userData = {
    email: testEmail,
    password: 'Test123456!',
    first_name: 'Test',
    last_name: 'Payment',
    phone: '22890123456'
  };

  try {
    const response = await axios.post(`${API_URL}/auth/register`, userData);

    if (response.data.success) {
      log(`✅ Compte créé : ${testEmail}`, 'green');

      // Activer le compte directement en base de données pour les tests
      const db = require('./src/config/database');
      await db('users').where({ email: testEmail }).update({ status: 'active' });
      log(`✅ Compte activé automatiquement (mode test)`, 'green');

      // Maintenant se connecter pour obtenir le token
      return await loginTestUser(userData.email, userData.password);
    }
  } catch (error) {
    if (error.response?.status === 409) {
      // Email déjà utilisé, tentons de se connecter
      log('⚠️ Compte existe déjà, tentative de connexion...', 'yellow');
      return await loginTestUser(userData.email, userData.password);
    }
    log(`❌ Erreur création compte : ${error.message}`, 'red');
    if (error.response?.data) {
      console.log('Détails erreur:', JSON.stringify(error.response.data, null, 2));
    }
    return false;
  }
}

/**
 * Connexion avec un compte existant
 */
async function loginTestUser(email, password) {
  try {
    const response = await axios.post(`${API_URL}/auth/login`, { email, password });

    if (response.data.success) {
      authToken = response.data.data.token;
      currentUserId = response.data.data.user.id;
      log(`✅ Connecté : ${email}`, 'green');
      return true;
    }
  } catch (error) {
    log(`❌ Erreur connexion : ${error.message}`, 'red');
    return false;
  }
}

/**
 * Étape 2 : Créer une commande de test
 */
async function createTestOrder(userId) {
  log('\n📦 Étape 2 : Création d\'une commande de test...', 'cyan');

  const { v4: uuidv4 } = require('uuid');
  const db = require('./src/config/database');

  // Créer une vraie commande en base de données
  const orderId = uuidv4();

  try {
    // Générer un numéro de commande unique
    const orderNumber = `ORD-${Date.now()}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;

    await db('orders').insert({
      id: orderId,
      order_number: orderNumber,
      customer_id: userId,
      subtotal: 15000,
      shipping_cost: 0,
      tax_amount: 0,
      total_amount: 15000,
      currency: 'FCFA',
      status: 'pending',
      payment_status: 'pending',
      payment_method: 'tmoney',
      created_at: db.fn.now(),
      updated_at: db.fn.now()
    });

    log(`✅ Commande créée : ${orderNumber}`, 'green');
    return orderId;
  } catch (error) {
    log(`❌ Erreur création commande : ${error.message}`, 'red');
    return null;
  }
}

/**
 * Étape 3 : Lancer un paiement simulé
 */
async function initiatePayment(orderId, scenario = 'success') {
  log(`\n💳 Étape 3 : Initiation du paiement (scénario: ${scenario})...`, 'cyan');

  const paymentData = {
    orderId: orderId,
    amount: 15000,
    paymentMethod: 'tmoney',
    phoneNumber: '+22870123456',
    scenario: scenario,
    delay: 2000, // 2 secondes (rapide pour test)
    currency: 'FCFA'
  };

  try {
    const response = await axios.post(
      `${API_URL}/payments/test/process`,
      paymentData,
      {
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        }
      }
    );

    if (response.data.success) {
      const { transactionId, steps, estimatedTime } = response.data.data;

      log(`✅ Paiement initié`, 'green');
      log(`🔑 Transaction ID : ${transactionId}`, 'bright');
      log(`⏱️  Temps estimé : ${estimatedTime}ms`, 'yellow');
      log(`📋 Nombre d'étapes : ${steps.length}`, 'yellow');

      return transactionId;
    }
  } catch (error) {
    log(`❌ Erreur initiation paiement : ${error.response?.data?.error || error.message}`, 'red');
    if (error.response?.data) {
      console.log('Détails erreur:', error.response.data);
    }
    return null;
  }
}

/**
 * Étape 4 : Polling du statut du paiement
 */
async function pollPaymentStatus(transactionId, maxAttempts = 15) {
  log(`\n🔄 Étape 4 : Polling du statut (max ${maxAttempts} tentatives)...`, 'cyan');

  for (let i = 1; i <= maxAttempts; i++) {
    try {
      const response = await axios.get(
        `${API_URL}/payments/test/status/${transactionId}`,
        {
          headers: {
            'Authorization': `Bearer ${authToken}`
          }
        }
      );

      if (response.data.success) {
        const { status, providerStatus, amount, currency } = response.data.data;

        // Afficher la progression
        const statusIcon = status === 'pending' ? '⏳' : status === 'completed' ? '✅' : '❌';
        log(`${statusIcon} Tentative ${i}/${maxAttempts} - Statut: ${status} | Provider: ${providerStatus}`, 'yellow');

        // Si terminé (succès ou échec), on arrête
        if (status === 'completed') {
          log(`\n🎉 PAIEMENT RÉUSSI !`, 'green');
          log(`💰 Montant : ${amount} ${currency}`, 'bright');
          log(`✅ Statut final : ${providerStatus}`, 'green');
          return { success: true, status, providerStatus };
        } else if (status === 'failed') {
          const { error } = response.data.data;
          log(`\n❌ PAIEMENT ÉCHOUÉ`, 'red');
          log(`🔴 Code erreur : ${error?.code || 'UNKNOWN'}`, 'red');
          log(`📝 Message : ${error?.message || 'Erreur inconnue'}`, 'red');
          return { success: false, status, error };
        }

        // Attendre 1 seconde avant le prochain poll (comme dans le frontend)
        await sleep(1000);
      }
    } catch (error) {
      log(`❌ Erreur lors du poll #${i} : ${error.message}`, 'red');
    }
  }

  log(`\n⏱️ Timeout : Paiement toujours en cours après ${maxAttempts} tentatives`, 'yellow');
  return { success: false, status: 'timeout' };
}

/**
 * Utilitaire : Sleep
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Test complet : Scénario de succès
 */
async function testSuccessScenario() {
  log('\n' + '='.repeat(60), 'bright');
  log('🧪 TEST 1 : SCÉNARIO DE SUCCÈS (TMoney)', 'bright');
  log('='.repeat(60), 'bright');

  // 1. Créer utilisateur
  const userCreated = await createTestUser();
  if (!userCreated) {
    log('❌ Impossible de créer/connecter l\'utilisateur', 'red');
    return false;
  }

  // 2. Créer commande
  const orderId = await createTestOrder(currentUserId);
  if (!orderId) {
    log('❌ Impossible de créer la commande', 'red');
    return false;
  }

  // 3. Initier paiement
  const transactionId = await initiatePayment(orderId, 'success');
  if (!transactionId) {
    log('❌ Impossible d\'initier le paiement', 'red');
    return false;
  }

  // 4. Polling statut
  const result = await pollPaymentStatus(transactionId);

  return result.success;
}

/**
 * Test complet : Scénario d'échec
 */
async function testFailureScenario() {
  log('\n' + '='.repeat(60), 'bright');
  log('🧪 TEST 2 : SCÉNARIO D\'ÉCHEC (Solde insuffisant)', 'bright');
  log('='.repeat(60), 'bright');

  // Réutiliser le token d'authentification existant
  if (!authToken) {
    const userCreated = await createTestUser();
    if (!userCreated) return false;
  }

  const orderId = await createTestOrder(currentUserId);
  if (!orderId) return false;
  const transactionId = await initiatePayment(orderId, 'insufficient_funds');

  if (!transactionId) return false;

  const result = await pollPaymentStatus(transactionId);

  // Pour un test d'échec, on s'attend à ce que success soit false
  return !result.success && result.status === 'failed';
}

/**
 * Exécuter tous les tests
 */
async function runAllTests() {
  log('\n' + '█'.repeat(60), 'bright');
  log('🎯 TESTS DU SYSTÈME DE PAIEMENT - FRONTEND-BACKEND', 'bright');
  log('█'.repeat(60) + '\n', 'bright');

  const results = {
    success: 0,
    failure: 0,
    total: 2
  };

  // Test 1 : Succès
  try {
    const test1 = await testSuccessScenario();
    if (test1) {
      results.success++;
      log('\n✅ TEST 1 RÉUSSI\n', 'green');
    } else {
      results.failure++;
      log('\n❌ TEST 1 ÉCHOUÉ\n', 'red');
    }
  } catch (error) {
    results.failure++;
    log(`\n❌ TEST 1 ERREUR : ${error.message}\n`, 'red');
  }

  // Attendre 2 secondes entre les tests
  await sleep(2000);

  // Test 2 : Échec
  try {
    const test2 = await testFailureScenario();
    if (test2) {
      results.success++;
      log('\n✅ TEST 2 RÉUSSI\n', 'green');
    } else {
      results.failure++;
      log('\n❌ TEST 2 ÉCHOUÉ\n', 'red');
    }
  } catch (error) {
    results.failure++;
    log(`\n❌ TEST 2 ERREUR : ${error.message}\n`, 'red');
  }

  // Résumé final
  log('\n' + '='.repeat(60), 'bright');
  log('📊 RÉSUMÉ DES TESTS', 'bright');
  log('='.repeat(60), 'bright');
  log(`Total : ${results.total} tests`, 'yellow');
  log(`✅ Réussis : ${results.success}`, 'green');
  log(`❌ Échoués : ${results.failure}`, 'red');
  log(`📈 Taux de réussite : ${(results.success / results.total * 100).toFixed(0)}%\n`, 'bright');

  if (results.success === results.total) {
    log('🎉 TOUS LES TESTS ONT RÉUSSI ! LE SYSTÈME FONCTIONNE PARFAITEMENT.', 'green');
    log('✅ Frontend-Backend connectés et opérationnels\n', 'green');
  } else {
    log('⚠️ Certains tests ont échoué. Vérifier les logs ci-dessus.\n', 'yellow');
  }

  process.exit(results.failure > 0 ? 1 : 0);
}

// Lancer les tests
runAllTests().catch(error => {
  log(`\n💥 ERREUR FATALE : ${error.message}`, 'red');
  console.error(error);
  process.exit(1);
});
