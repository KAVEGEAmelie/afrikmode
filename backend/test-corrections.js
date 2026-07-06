const axios = require('axios');

const BASE_URL = 'http://localhost:3001';

// Couleurs pour le terminal
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m'
};

console.log(`\n${colors.blue}${'='.repeat(60)}${colors.reset}`);
console.log(`${colors.blue}🧪 TEST DES 3 CORRECTIONS + 4 NOUVEAUX ENDPOINTS${colors.reset}`);
console.log(`${colors.blue}${'='.repeat(60)}${colors.reset}\n`);

let adminToken = null;
let clientToken = null;

// Fonction pour afficher le résultat d'un test
function showResult(name, success, status, message = '') {
  const symbol = success ? '✅' : '❌';
  const color = success ? colors.green : colors.red;
  console.log(`${symbol} ${name}`);
  console.log(`   ${color}Statut [${status}]${colors.reset}${message ? `: ${message}` : ''}`);
}

async function testEndpoint(name, method, url, data = null, token = null, expectedStatus = 200) {
  try {
    const config = {
      method,
      url: `${BASE_URL}${url}`,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      validateStatus: () => true // Accepter tous les status codes
    };
    
    if (data) {
      config.data = data;
    }
    
    console.log(`   🔍 ${method.toUpperCase()} ${url}`);
    const response = await axios(config);
    const success = response.status === expectedStatus;
    showResult(name, success, response.status, success ? 'OK' : `Attendu: ${expectedStatus}`);
    return { success, data: response.data, status: response.status };
  } catch (error) {
    const status = error.response?.status || 'ERROR';
    const message = error.response?.data?.message || error.message || 'Connexion refusée';
    console.log(`   ⚠️  Exception: ${error.code || error.message}`);
    showResult(name, false, status, message);
    return { success: false, status, message };
  }
}

async function runTests() {
  try {
    // 1. Connexion admin pour obtenir le token
    console.log(`\n${colors.yellow}📝 Préparation: Connexion Admin${colors.reset}\n`);
    const adminLogin = await testEndpoint(
      'Connexion Admin',
      'post',
      '/api/auth/login',
      { email: 'admin@afrikmode.com', password: 'AfrikMode2024!' },
      null,
      200
    );
    
    if (adminLogin.success) {
      console.log(`   📦 Response complet:`, JSON.stringify(adminLogin.data, null, 2).substring(0, 500));
      adminToken = adminLogin.data.tokens?.access?.token || adminLogin.data.token || adminLogin.data.accessToken || adminLogin.data.data?.token;
      console.log(`   ✅ Token admin obtenu: ${adminToken ? 'OUI' : 'NON'}`);
    } else {
      console.log(`   ❌ Impossible d'obtenir le token admin`);
    }

    // 2. Connexion client pour tester la recherche
    console.log(`\n${colors.yellow}📝 Préparation: Connexion Client${colors.reset}\n`);
    const clientLogin = await testEndpoint(
      'Connexion Client',
      'post',
      '/api/auth/login',
      { email: 'client1@example.com', password: 'Client123!' },
      null,
      200
    );
    
    if (clientLogin.success) {
      clientToken = clientLogin.data.tokens?.access?.token;
      console.log(`   ✅ Token client obtenu`);
    } else {
      console.log(`   ❌ Impossible d'obtenir le token client - test sans authentification`);
    }

    console.log(`\n${colors.yellow}${'='.repeat(60)}${colors.reset}`);
    console.log(`${colors.yellow}🔧 TESTS DES 3 CORRECTIONS${colors.reset}`);
    console.log(`${colors.yellow}${'='.repeat(60)}${colors.reset}\n`);

    // 3. Test recherche produits (CORRECTION 1)
    await testEndpoint(
      '1. Recherche produits',
      'get',
      '/api/products/search?q=test&page=1&limit=10',
      null,
      clientToken,
      200
    );

    // 4. Test liste commandes admin (CORRECTION 2)
    await testEndpoint(
      '2. Liste commandes admin',
      'get',
      '/api/admin/orders?page=1&limit=10',
      null,
      adminToken,
      200
    );

    // 5. Test commissions plateforme (CORRECTION 3)
    await testEndpoint(
      '3. Commissions plateforme',
      'get',
      '/api/admin/finances/commissions?page=1&limit=10',
      null,
      adminToken,
      200
    );

    console.log(`\n${colors.yellow}${'='.repeat(60)}${colors.reset}`);
    console.log(`${colors.yellow}🆕 TESTS DES 4 NOUVEAUX ENDPOINTS${colors.reset}`);
    console.log(`${colors.yellow}${'='.repeat(60)}${colors.reset}\n`);

    // 6. Test statistiques admin (NOUVEAU 1)
    await testEndpoint(
      '4. Statistiques admin',
      'get',
      '/api/admin/stats',
      null,
      adminToken,
      200
    );

    // 7. Test liste coupons (NOUVEAU 2)
    await testEndpoint(
      '5. Liste des coupons',
      'get',
      '/api/admin/coupons',
      null,
      adminToken,
      200
    );

    // 8. Test liste tickets (NOUVEAU 3)
    await testEndpoint(
      '6. Liste des tickets',
      'get',
      '/api/admin/tickets',
      null,
      adminToken,
      200
    );

    // 9. Test liste demandes vendeurs (NOUVEAU 4)
    await testEndpoint(
      '7. Liste demandes vendeurs',
      'get',
      '/api/admin/vendor-applications',
      null,
      adminToken,
      200
    );

    console.log(`\n${colors.blue}${'='.repeat(60)}${colors.reset}`);
    console.log(`${colors.green}✅ TESTS TERMINÉS${colors.reset}`);
    console.log(`${colors.blue}${'='.repeat(60)}${colors.reset}\n`);

  } catch (error) {
    console.error(`\n${colors.red}❌ Erreur lors des tests:${colors.reset}`, error.message);
  }
}

// Lancer les tests
runTests();
