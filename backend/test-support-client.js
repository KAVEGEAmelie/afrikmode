/**
 * Script de test du système de support client (tickets)
 * 
 * Ce script teste toutes les fonctionnalités :
 * 1. Création de tickets
 * 2. Liste avec pagination et filtres
 * 3. Affichage détail ticket
 * 4. Ajout de messages
 * 5. Fermeture de ticket
 * 6. Évaluation satisfaction
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';
let authToken = '';
let testTicketId = '';

// Couleurs pour la console
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m'
};

const log = {
  success: (msg) => console.log(`${colors.green}✅ ${msg}${colors.reset}`),
  error: (msg) => console.log(`${colors.red}❌ ${msg}${colors.reset}`),
  info: (msg) => console.log(`${colors.blue}ℹ️  ${msg}${colors.reset}`),
  warning: (msg) => console.log(`${colors.yellow}⚠️  ${msg}${colors.reset}`),
  test: (msg) => console.log(`${colors.magenta}🧪 ${msg}${colors.reset}`)
};

// Fonction pour se connecter
async function login() {
  try {
    log.test('Test 1: Connexion utilisateur...');
    const response = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'amelie.kavege@example.com',
      password: 'Password123!'
    });

    if (response.data.success && response.data.data.token) {
      authToken = response.data.data.token;
      log.success('Connexion réussie');
      log.info(`Token: ${authToken.substring(0, 20)}...`);
      return true;
    }
  } catch (error) {
    log.error(`Erreur connexion: ${error.response?.data?.message || error.message}`);
    return false;
  }
}

// Test 2: Créer un ticket
async function createTicket() {
  try {
    log.test('Test 2: Création d\'un ticket...');
    
    const ticketData = {
      subject: 'Ma commande n\'est pas arrivée',
      description: 'Bonjour, j\'ai passé une commande il y a 2 semaines (commande #ORD-2024-001234) mais je n\'ai toujours rien reçu. Pouvez-vous vérifier l\'état de ma livraison ? Merci.',
      category: 'order_issue',
      priority: 'high',
      tags: ['livraison', 'retard', 'urgent']
    };

    const response = await axios.post(
      `${BASE_URL}/tickets`,
      ticketData,
      {
        headers: { Authorization: `Bearer ${authToken}` }
      }
    );

    if (response.data.success && response.data.data) {
      testTicketId = response.data.data.id;
      log.success('Ticket créé avec succès');
      log.info(`ID: ${testTicketId}`);
      log.info(`Numéro: ${response.data.data.ticket_number}`);
      log.info(`Statut: ${response.data.data.status}`);
      return true;
    }
  } catch (error) {
    log.error(`Erreur création ticket: ${error.response?.data?.message || error.message}`);
    return false;
  }
}

// Test 3: Obtenir la liste des tickets
async function getTickets() {
  try {
    log.test('Test 3: Récupération liste des tickets...');
    
    const response = await axios.get(
      `${BASE_URL}/tickets?page=1&limit=10`,
      {
        headers: { Authorization: `Bearer ${authToken}` }
      }
    );

    if (response.data.success && response.data.data) {
      log.success(`${response.data.data.length} tickets trouvés`);
      
      if (response.data.pagination) {
        log.info(`Page: ${response.data.pagination.page}/${response.data.pagination.totalPages}`);
        log.info(`Total: ${response.data.pagination.total} tickets`);
      }
      
      return true;
    }
  } catch (error) {
    log.error(`Erreur liste tickets: ${error.response?.data?.message || error.message}`);
    return false;
  }
}

// Test 4: Obtenir détail du ticket
async function getTicketDetail() {
  try {
    log.test('Test 4: Récupération détail ticket...');
    
    const response = await axios.get(
      `${BASE_URL}/tickets/${testTicketId}`,
      {
        headers: { Authorization: `Bearer ${authToken}` }
      }
    );

    if (response.data.success && response.data.data) {
      const ticket = response.data.data;
      log.success('Détail ticket récupéré');
      log.info(`Sujet: ${ticket.subject}`);
      log.info(`Statut: ${ticket.status}`);
      log.info(`Priorité: ${ticket.priority}`);
      log.info(`Messages: ${ticket.messages?.length || 0}`);
      return true;
    }
  } catch (error) {
    log.error(`Erreur détail ticket: ${error.response?.data?.message || error.message}`);
    return false;
  }
}

// Test 5: Ajouter un message
async function addMessage() {
  try {
    log.test('Test 5: Ajout d\'un message...');
    
    const response = await axios.post(
      `${BASE_URL}/tickets/${testTicketId}/messages`,
      {
        message: 'Voici des informations complémentaires : mon adresse de livraison est correcte et mon téléphone est joignable.'
      },
      {
        headers: { Authorization: `Bearer ${authToken}` }
      }
    );

    if (response.data.success) {
      log.success('Message ajouté avec succès');
      return true;
    }
  } catch (error) {
    log.error(`Erreur ajout message: ${error.response?.data?.message || error.message}`);
    return false;
  }
}

// Test 6: Tester les filtres
async function testFilters() {
  try {
    log.test('Test 6: Test des filtres...');
    
    // Filtre par statut
    const response1 = await axios.get(
      `${BASE_URL}/tickets?status=open`,
      {
        headers: { Authorization: `Bearer ${authToken}` }
      }
    );
    log.success(`Filtré par statut 'open': ${response1.data.data.length} tickets`);

    // Filtre par priorité
    const response2 = await axios.get(
      `${BASE_URL}/tickets?priority=high`,
      {
        headers: { Authorization: `Bearer ${authToken}` }
      }
    );
    log.success(`Filtré par priorité 'high': ${response2.data.data.length} tickets`);

    // Filtre par catégorie
    const response3 = await axios.get(
      `${BASE_URL}/tickets?category=order_issue`,
      {
        headers: { Authorization: `Bearer ${authToken}` }
      }
    );
    log.success(`Filtré par catégorie 'order_issue': ${response3.data.data.length} tickets`);

    return true;
  } catch (error) {
    log.error(`Erreur test filtres: ${error.response?.data?.message || error.message}`);
    return false;
  }
}

// Test 7: Fermer le ticket (optionnel - décommenter pour tester)
async function closeTicket() {
  try {
    log.test('Test 7: Fermeture du ticket...');
    
    const response = await axios.post(
      `${BASE_URL}/tickets/${testTicketId}/close`,
      {
        reason: 'Problème résolu'
      },
      {
        headers: { Authorization: `Bearer ${authToken}` }
      }
    );

    if (response.data.success) {
      log.success('Ticket fermé avec succès');
      return true;
    }
  } catch (error) {
    log.error(`Erreur fermeture ticket: ${error.response?.data?.message || error.message}`);
    return false;
  }
}

// Test 8: Évaluer satisfaction (optionnel - après fermeture)
async function rateSatisfaction() {
  try {
    log.test('Test 8: Évaluation satisfaction...');
    
    const response = await axios.post(
      `${BASE_URL}/tickets/${testTicketId}/satisfaction`,
      {
        rating: 5,
        comment: 'Excellent support, problème résolu rapidement !'
      },
      {
        headers: { Authorization: `Bearer ${authToken}` }
      }
    );

    if (response.data.success) {
      log.success('Évaluation enregistrée');
      return true;
    }
  } catch (error) {
    log.error(`Erreur évaluation: ${error.response?.data?.message || error.message}`);
    return false;
  }
}

// Exécuter tous les tests
async function runAllTests() {
  console.log('\n' + '='.repeat(60));
  console.log('🚀 TESTS SYSTÈME DE SUPPORT CLIENT (TICKETS)');
  console.log('='.repeat(60) + '\n');

  const results = {
    total: 0,
    passed: 0,
    failed: 0
  };

  // Test 1: Login
  results.total++;
  if (await login()) {
    results.passed++;
  } else {
    results.failed++;
    log.error('Impossible de continuer sans authentification');
    return;
  }

  console.log('');

  // Test 2: Créer ticket
  results.total++;
  if (await createTicket()) {
    results.passed++;
  } else {
    results.failed++;
  }

  console.log('');

  // Test 3: Liste tickets
  results.total++;
  if (await getTickets()) {
    results.passed++;
  } else {
    results.failed++;
  }

  console.log('');

  // Test 4: Détail ticket
  if (testTicketId) {
    results.total++;
    if (await getTicketDetail()) {
      results.passed++;
    } else {
      results.failed++;
    }
  }

  console.log('');

  // Test 5: Ajouter message
  if (testTicketId) {
    results.total++;
    if (await addMessage()) {
      results.passed++;
    } else {
      results.failed++;
    }
  }

  console.log('');

  // Test 6: Filtres
  results.total++;
  if (await testFilters()) {
    results.passed++;
  } else {
    results.failed++;
  }

  console.log('');

  // Tests optionnels (décommenter pour tester)
  // log.warning('Tests de fermeture et évaluation désactivés (décommenter pour tester)');
  
  /*
  // Test 7: Fermer ticket
  if (testTicketId) {
    results.total++;
    if (await closeTicket()) {
      results.passed++;
    } else {
      results.failed++;
    }
  }

  console.log('');

  // Test 8: Évaluation
  if (testTicketId) {
    results.total++;
    if (await rateSatisfaction()) {
      results.passed++;
    } else {
      results.failed++;
    }
  }
  */

  // Résumé
  console.log('\n' + '='.repeat(60));
  console.log('📊 RÉSUMÉ DES TESTS');
  console.log('='.repeat(60));
  console.log(`Total: ${results.total} tests`);
  console.log(`${colors.green}Réussis: ${results.passed}${colors.reset}`);
  console.log(`${colors.red}Échoués: ${results.failed}${colors.reset}`);
  console.log('='.repeat(60) + '\n');

  if (results.failed === 0) {
    log.success('🎉 TOUS LES TESTS ONT RÉUSSI !');
  } else {
    log.warning(`⚠️  ${results.failed} test(s) ont échoué`);
  }

  console.log('\n' + '='.repeat(60));
  console.log('📝 ACCÈS FRONTEND');
  console.log('='.repeat(60));
  log.info('Liste tickets: http://localhost:4200/profile/tickets');
  log.info('Créer ticket: http://localhost:4200/profile/tickets/new');
  if (testTicketId) {
    log.info(`Détail ticket: http://localhost:4200/profile/tickets/${testTicketId}`);
  }
  console.log('='.repeat(60) + '\n');
}

// Lancer les tests
runAllTests().catch(error => {
  log.error(`Erreur fatale: ${error.message}`);
  process.exit(1);
});
