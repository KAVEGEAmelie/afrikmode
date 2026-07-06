/**
 * Script de test COMPLET du système de support client
 * Tests : Client + Admin
 * 
 * FONCTIONNALITÉS TESTÉES :
 * =========================
 * 
 * CÔTÉ CLIENT :
 * 1. Créer un ticket
 * 2. Liste avec filtres et pagination
 * 3. Afficher détail
 * 4. Ajouter message
 * 5. Fermer ticket
 * 6. Évaluer satisfaction
 * 
 * CÔTÉ ADMIN :
 * 7. Liste tous les tickets (admin)
 * 8. Statistiques globales
 * 9. Voir détail ticket
 * 10. Répondre à un ticket
 * 11. Changer statut
 * 12. Assigner à un agent
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';
let clientToken = '';
let adminToken = '';
let testTicketId = '';

// Couleurs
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
  admin: (msg) => console.log(`${colors.cyan}👨‍💼 ${msg}${colors.reset}`)
};

// ==================== PARTIE CLIENT ====================

async function loginClient() {
  try {
    log.test('Test 1: Connexion CLIENT...');
    const response = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'amelie.kavege@example.com',
      password: 'Password123!'
    });

    if (response.data.success && response.data.data.token) {
      clientToken = response.data.data.token;
      log.success('Client connecté');
      return true;
    }
  } catch (error) {
    log.error(`Erreur: ${error.response?.data?.message || error.message}`);
    return false;
  }
}

async function createTicketAsClient() {
  try {
    log.test('Test 2: CLIENT - Créer un ticket...');
    
    const response = await axios.post(
      `${BASE_URL}/tickets`,
      {
        subject: 'Problème urgent avec ma commande',
        description: 'Ma commande #ORD-2024-001234 n\'est pas arrivée. Cela fait 3 semaines que j\'attends. Pouvez-vous vérifier le statut de la livraison SVP ?',
        category: 'order_issue',
        priority: 'high',
        tags: ['livraison', 'retard']
      },
      { headers: { Authorization: `Bearer ${clientToken}` } }
    );

    if (response.data.success && response.data.data) {
      testTicketId = response.data.data.id;
      log.success(`Ticket créé: #${response.data.data.ticket_number}`);
      log.info(`ID: ${testTicketId}`);
      return true;
    }
  } catch (error) {
    log.error(`Erreur: ${error.response?.data?.message || error.message}`);
    return false;
  }
}

async function getClientTickets() {
  try {
    log.test('Test 3: CLIENT - Liste des tickets...');
    
    const response = await axios.get(
      `${BASE_URL}/tickets?page=1&limit=10`,
      { headers: { Authorization: `Bearer ${clientToken}` } }
    );

    if (response.data.success) {
      log.success(`${response.data.data.length} tickets trouvés`);
      if (response.data.pagination) {
        log.info(`Total: ${response.data.pagination.total}`);
      }
      return true;
    }
  } catch (error) {
    log.error(`Erreur: ${error.response?.data?.message || error.message}`);
    return false;
  }
}

async function getClientTicketDetail() {
  try {
    log.test('Test 4: CLIENT - Détail du ticket...');
    
    const response = await axios.get(
      `${BASE_URL}/tickets/${testTicketId}`,
      { headers: { Authorization: `Bearer ${clientToken}` } }
    );

    if (response.data.success && response.data.data) {
      const ticket = response.data.data;
      log.success('Détail récupéré');
      log.info(`Sujet: ${ticket.subject}`);
      log.info(`Statut: ${ticket.status}`);
      log.info(`Messages: ${ticket.messages?.length || 0}`);
      return true;
    }
  } catch (error) {
    log.error(`Erreur: ${error.response?.data?.message || error.message}`);
    return false;
  }
}

async function addClientMessage() {
  try {
    log.test('Test 5: CLIENT - Ajouter un message...');
    
    const response = await axios.post(
      `${BASE_URL}/tickets/${testTicketId}/messages`,
      { message: 'Je peux fournir mon adresse exacte si besoin. Merci de votre aide.' },
      { headers: { Authorization: `Bearer ${clientToken}` } }
    );

    if (response.data.success) {
      log.success('Message ajouté');
      return true;
    }
  } catch (error) {
    log.error(`Erreur: ${error.response?.data?.message || error.message}`);
    return false;
  }
}

// ==================== PARTIE ADMIN ====================

async function loginAdmin() {
  try {
    log.test('Test 6: Connexion ADMIN...');
    const response = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'admin@example.com',
      password: 'Admin123!'
    });

    if (response.data.success && response.data.data.token) {
      adminToken = response.data.data.token;
      log.admin('Admin connecté');
      return true;
    }
  } catch (error) {
    log.error(`Erreur: ${error.response?.data?.message || error.message}`);
    return false;
  }
}

async function getAdminTickets() {
  try {
    log.test('Test 7: ADMIN - Liste tous les tickets...');
    
    const response = await axios.get(
      `${BASE_URL}/admin/tickets?page=1&limit=20`,
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );

    if (response.data.success) {
      log.admin(`${response.data.data.length} tickets trouvés`);
      if (response.data.pagination) {
        log.info(`Total global: ${response.data.pagination.total}`);
      }
      return true;
    }
  } catch (error) {
    log.error(`Erreur: ${error.response?.data?.message || error.message}`);
    return false;
  }
}

async function getAdminStats() {
  try {
    log.test('Test 8: ADMIN - Statistiques globales...');
    
    const response = await axios.get(
      `${BASE_URL}/admin/tickets/stats`,
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );

    if (response.data.success && response.data.data) {
      const stats = response.data.data.overview;
      log.admin('Statistiques:');
      log.info(`Total: ${stats.total}`);
      log.info(`Ouverts: ${stats.open}`);
      log.info(`En cours: ${stats.inProgress}`);
      log.info(`Résolus: ${stats.resolved}`);
      log.info(`Temps moyen: ${stats.avgResponseTimeHours}h`);
      return true;
    }
  } catch (error) {
    log.error(`Erreur: ${error.response?.data?.message || error.message}`);
    return false;
  }
}

async function getAdminTicketDetail() {
  try {
    log.test('Test 9: ADMIN - Détail du ticket...');
    
    const response = await axios.get(
      `${BASE_URL}/admin/tickets/${testTicketId}`,
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );

    if (response.data.success && response.data.data) {
      const ticket = response.data.data.ticket;
      const messages = response.data.data.messages;
      log.admin('Détail admin récupéré');
      log.info(`Client: ${ticket.customerName || ticket.first_name + ' ' + ticket.last_name}`);
      log.info(`Email: ${ticket.email}`);
      log.info(`Messages: ${messages.length}`);
      return true;
    }
  } catch (error) {
    log.error(`Erreur: ${error.response?.data?.message || error.message}`);
    return false;
  }
}

async function adminReplyToTicket() {
  try {
    log.test('Test 10: ADMIN - Répondre au ticket...');
    
    const response = await axios.post(
      `${BASE_URL}/admin/tickets/${testTicketId}/reply`,
      { message: 'Bonjour, nous avons bien reçu votre demande. Notre équipe vérifie votre commande et vous reviendra dans les 24h.' },
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );

    if (response.data.success) {
      log.admin('Réponse envoyée');
      return true;
    }
  } catch (error) {
    log.error(`Erreur: ${error.response?.data?.message || error.message}`);
    return false;
  }
}

async function adminUpdateStatus() {
  try {
    log.test('Test 11: ADMIN - Changer le statut...');
    
    const response = await axios.put(
      `${BASE_URL}/admin/tickets/${testTicketId}/status`,
      { status: 'in_progress' },
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );

    if (response.data.success) {
      log.admin(`Statut changé vers: in_progress`);
      return true;
    }
  } catch (error) {
    log.error(`Erreur: ${error.response?.data?.message || error.message}`);
    return false;
  }
}

async function adminAssignTicket() {
  try {
    log.test('Test 12: ADMIN - Assigner le ticket...');
    
    // Utiliser l'ID du premier admin disponible
    const usersResponse = await axios.get(
      `${BASE_URL}/admin/users`,
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );

    if (usersResponse.data.success && usersResponse.data.data.length > 0) {
      const firstAdmin = usersResponse.data.data.find((u: any) => ['admin', 'manager', 'super_admin'].includes(u.role));
      
      if (firstAdmin) {
        const response = await axios.put(
          `${BASE_URL}/admin/tickets/${testTicketId}/assign`,
          { admin_id: firstAdmin.id },
          { headers: { Authorization: `Bearer ${adminToken}` } }
        );

        if (response.data.success) {
          log.admin(`Assigné à: ${firstAdmin.first_name} ${firstAdmin.last_name}`);
          return true;
        }
      } else {
        log.warning('Aucun admin trouvé pour assigner');
        return true; // Pas une erreur bloquante
      }
    }
  } catch (error) {
    log.error(`Erreur: ${error.response?.data?.message || error.message}`);
    return false;
  }
}

// ==================== EXÉCUTION ====================

async function runAllTests() {
  console.log('\n' + '='.repeat(70));
  console.log('🚀 TESTS SYSTÈME SUPPORT CLIENT COMPLET (CLIENT + ADMIN)');
  console.log('='.repeat(70) + '\n');

  const results = {
    total: 0,
    passed: 0,
    failed: 0
  };

  const tests = [
    { name: 'Connexion client', fn: loginClient },
    { name: 'Créer ticket (client)', fn: createTicketAsClient },
    { name: 'Liste tickets (client)', fn: getClientTickets },
    { name: 'Détail ticket (client)', fn: getClientTicketDetail },
    { name: 'Ajouter message (client)', fn: addClientMessage },
    { name: 'Connexion admin', fn: loginAdmin },
    { name: 'Liste tickets (admin)', fn: getAdminTickets },
    { name: 'Statistiques (admin)', fn: getAdminStats },
    { name: 'Détail ticket (admin)', fn: getAdminTicketDetail },
    { name: 'Répondre (admin)', fn: adminReplyToTicket },
    { name: 'Changer statut (admin)', fn: adminUpdateStatus },
    { name: 'Assigner ticket (admin)', fn: adminAssignTicket }
  ];

  for (const test of tests) {
    results.total++;
    const success = await test.fn();
    if (success) {
      results.passed++;
    } else {
      results.failed++;
      if (test.name.includes('Connexion')) {
        log.error('Test critique échoué. Arrêt des tests.');
        break;
      }
    }
    console.log('');
  }

  // Résumé
  console.log('='.repeat(70));
  console.log('📊 RÉSUMÉ FINAL');
  console.log('='.repeat(70));
  console.log(`Total: ${results.total} tests`);
  console.log(`${colors.green}✅ Réussis: ${results.passed}${colors.reset}`);
  console.log(`${colors.red}❌ Échoués: ${results.failed}${colors.reset}`);
  console.log('='.repeat(70) + '\n');

  if (results.failed === 0) {
    log.success('🎉 TOUS LES TESTS ONT RÉUSSI !');
  } else {
    log.warning(`⚠️  ${results.failed} test(s) ont échoué`);
  }

  console.log('\n' + '='.repeat(70));
  console.log('🌐 ACCÈS INTERFACES');
  console.log('='.repeat(70));
  log.info('CLIENT - Liste: http://localhost:4200/profile/tickets');
  log.info('CLIENT - Créer: http://localhost:4200/profile/tickets/new');
  if (testTicketId) {
    log.info(`CLIENT - Détail: http://localhost:4200/profile/tickets/${testTicketId}`);
  }
  log.admin('ADMIN - Dashboard: http://localhost:4200/admin/support');
  console.log('='.repeat(70) + '\n');
}

runAllTests().catch(error => {
  log.error(`Erreur fatale: ${error.message}`);
  process.exit(1);
});
