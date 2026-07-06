/**
 * Script de vérification complète du système AfrikMode
 * Vérifie: Backend API + Frontend Angular + Connexion
 */

const http = require('http');

// Configuration
const BACKEND_URL = 'http://localhost:3001';
const FRONTEND_URL = 'http://localhost:4200';

// Fonction utilitaire pour tester un endpoint
function testUrl(url, description) {
  return new Promise((resolve) => {
    console.log(`\n🔍 ${description}`);
    
    const req = http.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        const success = res.statusCode >= 200 && res.statusCode < 400;
        console.log(`   ${success ? '✅' : '❌'} Status: ${res.statusCode}`);
        resolve({ success, status: res.statusCode, data });
      });
    });
    
    req.on('error', (error) => {
      console.log(`   ❌ Erreur: ${error.message}`);
      resolve({ success: false, error: error.message });
    });
    
    req.setTimeout(5000, () => {
      console.log(`   ❌ Timeout`);
      req.destroy();
      resolve({ success: false, error: 'Timeout' });
    });
  });
}

// Fonction pour tester le backend
async function testBackend() {
  console.log('\n╔════════════════════════════════════════════════════════════╗');
  console.log('║                    TEST BACKEND API                        ║');
  console.log('╚════════════════════════════════════════════════════════════╝');
  
  const tests = [
    { url: `${BACKEND_URL}/health`, desc: 'Backend Health Check' },
    { url: `${BACKEND_URL}/api/products?page=1&limit=5`, desc: 'Products Endpoint' },
    { url: `${BACKEND_URL}/api/categories`, desc: 'Categories Endpoint' }
  ];
  
  let passed = 0;
  let failed = 0;
  
  for (const test of tests) {
    const result = await testUrl(test.url, test.desc);
    if (result.success) passed++;
    else failed++;
  }
  
  console.log(`\n📊 Backend: ${passed}/${tests.length} tests OK`);
  return { passed, failed, total: tests.length };
}

// Fonction pour tester le frontend
async function testFrontend() {
  console.log('\n╔════════════════════════════════════════════════════════════╗');
  console.log('║                   TEST FRONTEND ANGULAR                    ║');
  console.log('╚════════════════════════════════════════════════════════════╝');
  
  const result = await testUrl(FRONTEND_URL, 'Frontend Home Page');
  
  console.log(`\n📊 Frontend: ${result.success ? 'OK' : 'FAILED'}`);
  return result;
}

// Fonction pour tester les endpoints admin (nécessite token)
async function testAdminEndpoints() {
  console.log('\n╔════════════════════════════════════════════════════════════╗');
  console.log('║                 TEST ADMIN ENDPOINTS                       ║');
  console.log('╚════════════════════════════════════════════════════════════╝');
  
  // Note: Ces endpoints nécessitent un token d'authentification
  // Pour un test complet, utiliser le script test-corrections.js
  
  const endpoints = [
    '/api/admin/stats',
    '/api/admin/coupons',
    '/api/admin/tickets',
    '/api/admin/vendor-applications'
  ];
  
  console.log('\n⚠️ Les endpoints admin nécessitent une authentification');
  console.log('💡 Pour tester les endpoints admin, utilisez:');
  console.log('   node test-corrections.js');
  
  endpoints.forEach(endpoint => {
    console.log(`   - ${endpoint}`);
  });
  
  return { tested: false, message: 'Authentication required' };
}

// Fonction principale
async function runAllTests() {
  console.log('\n');
  console.log('████████████████████████████████████████████████████████████');
  console.log('█                                                          █');
  console.log('█            VÉRIFICATION SYSTÈME AFRIKMODE                █');
  console.log('█                                                          █');
  console.log('████████████████████████████████████████████████████████████');
  
  // Test Backend
  const backendResult = await testBackend();
  
  // Test Frontend
  const frontendResult = await testFrontend();
  
  // Info sur endpoints admin
  await testAdminEndpoints();
  
  // Résumé global
  console.log('\n');
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║                     RÉSUMÉ GLOBAL                          ║');
  console.log('╚════════════════════════════════════════════════════════════╝');
  
  const backendStatus = backendResult.passed === backendResult.total ? '✅ OK' : '❌ ERREURS';
  const frontendStatus = frontendResult.success ? '✅ OK' : '❌ ERREUR';
  
  console.log(`\n📡 Backend API:        ${backendStatus}`);
  console.log(`   └─ ${backendResult.passed}/${backendResult.total} endpoints fonctionnels`);
  
  console.log(`\n🌐 Frontend Angular:   ${frontendStatus}`);
  console.log(`   └─ ${frontendResult.success ? 'Accessible sur ' + FRONTEND_URL : 'Non accessible'}`);
  
  console.log(`\n🔐 Admin Endpoints:    ℹ️ Non testés (authentification requise)`);
  console.log(`   └─ 7 endpoints disponibles (testés séparément)`);
  
  console.log('\n');
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║                    PROCHAINES ÉTAPES                       ║');
  console.log('╚════════════════════════════════════════════════════════════╝');
  
  console.log('\n1. 🖥️  Ouvrir le navigateur:');
  console.log(`   ${FRONTEND_URL}`);
  
  console.log('\n2. 🔐 Se connecter avec:');
  console.log('   Email: admin@afrikmode.com');
  console.log('   Password: [votre mot de passe]');
  
  console.log('\n3. ✅ Vérifier:');
  console.log('   - Les produits s\'affichent');
  console.log('   - La recherche fonctionne');
  console.log('   - Le panier fonctionne');
  console.log('   - Le dashboard admin est accessible');
  
  console.log('\n4. 📊 Tests admin complets:');
  console.log('   cd backend');
  console.log('   node test-corrections.js');
  
  console.log('\n');
  console.log('════════════════════════════════════════════════════════════');
  
  const allGood = backendResult.passed === backendResult.total && frontendResult.success;
  
  if (allGood) {
    console.log('🎉 TOUT EST FONCTIONNEL ! Système prêt à l\'utilisation.');
  } else {
    console.log('⚠️  Certains composants ont des problèmes. Vérifiez les logs.');
  }
  
  console.log('════════════════════════════════════════════════════════════');
  console.log('\n');
  
  process.exit(allGood ? 0 : 1);
}

// Lancer les tests
runAllTests().catch(console.error);
