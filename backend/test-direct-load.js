// Test de chargement en temps réel
console.log('\n🔍 TEST DE CHARGEMENT DIRECT DES ROUTES\n');

// Nettoyer tout le cache des routes admin
Object.keys(require.cache).forEach(key => {
  if (key.includes('routes\\admin') || key.includes('controllers\\admin')) {
    delete require.cache[key];
    console.log(`🧹 Cache supprimé: ${key.split('\\').pop()}`);
  }
});

console.log('\n📚 Rechargement des routes...\n');

try {
  const adminRoutes = require('./src/routes/admin/index.js');
  console.log('✅ admin/index.js chargé');
  
  if (adminRoutes.stack) {
    console.log(`\n📋 ${adminRoutes.stack.length} routes trouvées:\n`);
    
    const newOnes = [];
    adminRoutes.stack.forEach((layer, idx) => {
      if (layer.regexp) {
        const path = layer.regexp.toString();
        if (path.includes('stats') || path.includes('coupons') || 
            path.includes('tickets') || path.includes('vendor-applications')) {
          newOnes.push({
            index: idx + 1,
            path: path.replace(/^\/\^\\\//, '/').replace(/\\\//g, '/').replace(/\\?.*$/, '')
          });
        }
      }
    });
    
    console.log('🆕 NOUVELLES ROUTES:');
    if (newOnes.length > 0) {
      newOnes.forEach(r => console.log(`   ${r.index}. ${r.path}`));
    } else {
      console.log('   ❌ AUCUNE NOUVELLE ROUTE DÉTECTÉE');
    }
  }
  
  // Test direct des fichiers
  console.log('\n🧪 TEST DIRECT DES FICHIERS:\n');
  
  const files = [
    { name: 'adminStats.js', path: './src/routes/admin/adminStats.js' },
    { name: 'adminCoupons.js', path: './src/routes/admin/adminCoupons.js' },
    { name: 'adminTickets.js', path: './src/routes/admin/adminTickets.js' },
    { name: 'adminVendorApplications.js', path: './src/routes/admin/adminVendorApplications.js' }
  ];
  
  files.forEach(file => {
    try {
      const route = require(file.path);
      console.log(`✅ ${file.name} → Type: ${route.constructor.name}, Routes: ${route.stack ? route.stack.length : 0}`);
    } catch (error) {
      console.log(`❌ ${file.name} → ${error.message}`);
    }
  });
  
} catch (error) {
  console.error('\n❌ ERREUR:', error.message);
  console.error(error.stack);
}

console.log('\n');
