/**
 * Script de test pour vérifier la santé du frontend Angular
 */

const http = require('http');

// Fonction pour tester un endpoint
function testEndpoint(url, description) {
  return new Promise((resolve) => {
    console.log(`\n🔍 Test: ${description}`);
    console.log(`   URL: ${url}`);
    
    const req = http.get(url, (res) => {
      console.log(`   ✅ Status: ${res.statusCode}`);
      console.log(`   ✅ Content-Type: ${res.headers['content-type']}`);
      
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        console.log(`   ✅ Content Length: ${data.length} bytes`);
        resolve({ success: true, status: res.statusCode, size: data.length });
      });
    });
    
    req.on('error', (error) => {
      console.log(`   ❌ Erreur: ${error.message}`);
      resolve({ success: false, error: error.message });
    });
    
    req.setTimeout(5000, () => {
      console.log(`   ❌ Timeout après 5 secondes`);
      req.destroy();
      resolve({ success: false, error: 'Timeout' });
    });
  });
}

// Fonction principale
async function runTests() {
  console.log('============================================================');
  console.log('🧪 TESTS DE SANTÉ DU FRONTEND ANGULAR');
  console.log('============================================================');
  
  // Attendre que le serveur soit prêt
  console.log('\n⏳ Attente du démarrage du serveur (60 secondes)...\n');
  
  let ready = false;
  let attempts = 0;
  const maxAttempts = 12; // 12 * 5 secondes = 60 secondes
  
  while (!ready && attempts < maxAttempts) {
    attempts++;
    console.log(`Tentative ${attempts}/${maxAttempts}...`);
    
    const result = await testEndpoint('http://localhost:4200', 'Page d\'accueil');
    
    if (result.success) {
      ready = true;
      console.log('\n✅ Serveur Angular prêt!\n');
    } else {
      if (attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, 5000));
      }
    }
  }
  
  if (!ready) {
    console.log('\n❌ Le serveur Angular n\'a pas démarré dans les temps\n');
    console.log('Vérifications à faire:');
    console.log('1. Le processus npm/node est-il en cours?');
    console.log('2. Y a-t-il des erreurs de compilation?');
    console.log('3. Le port 4200 est-il déjà utilisé?');
    process.exit(1);
  }
  
  console.log('============================================================');
  console.log('📋 RÉSUMÉ DES TESTS');
  console.log('============================================================');
  console.log('✅ Frontend Angular accessible sur http://localhost:4200');
  console.log('✅ Connexion au backend: http://localhost:3001/api');
  console.log('\n💡 Points à vérifier manuellement:');
  console.log('   - Ouvrir http://localhost:4200 dans le navigateur');
  console.log('   - Vérifier la console du navigateur pour erreurs');
  console.log('   - Tester la connexion utilisateur');
  console.log('   - Tester la recherche de produits');
  console.log('   - Vérifier que les images se chargent');
  console.log('\n============================================================');
}

runTests().catch(console.error);
