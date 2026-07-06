// Script pour forcer le rechargement complet des routes admin
const path = require('path');

console.log('\n🔄 NETTOYAGE DU CACHE NODE.JS\n');

// Chemins à nettoyer
const pathsToClean = [
  path.join(__dirname, 'src', 'routes', 'admin', 'index.js'),
  path.join(__dirname, 'src', 'routes', 'admin', 'adminStats.js'),
  path.join(__dirname, 'src', 'routes', 'admin', 'adminCoupons.js'),
  path.join(__dirname, 'src', 'routes', 'admin', 'adminTickets.js'),
  path.join(__dirname, 'src', 'routes', 'admin', 'adminVendorApplications.js'),
  path.join(__dirname, 'src', 'controllers', 'adminStatsController.js'),
  path.join(__dirname, 'src', 'controllers', 'adminCouponController.js'),
  path.join(__dirname, 'src', 'controllers', 'adminTicketController.js'),
  path.join(__dirname, 'src', 'controllers', 'adminVendorApplicationController.js')
];

let cleaned = 0;
pathsToClean.forEach(filePath => {
  const normalized = path.normalize(filePath);
  if (require.cache[normalized]) {
    delete require.cache[normalized];
    console.log(`✅ Cache nettoyé: ${path.basename(filePath)}`);
    cleaned++;
  } else {
    console.log(`⚠️  Pas en cache: ${path.basename(filePath)}`);
  }
});

console.log(`\n📊 Total: ${cleaned} module(s) nettoyé(s)\n`);

// Forcer le rechargement
console.log('🔄 Rechargement des modules...\n');

try {
  const adminRoutes = require('./src/routes/admin/index.js');
  console.log('✅ Routes admin rechargées');
  
  if (adminRoutes.stack) {
    const newRoutes = adminRoutes.stack.filter(layer => 
      layer.regexp && (
        layer.regexp.toString().includes('stats') ||
        layer.regexp.toString().includes('coupons') ||
        layer.regexp.toString().includes('tickets') ||
        layer.regexp.toString().includes('vendor-applications')
      )
    );
    console.log(`✅ ${newRoutes.length} nouvelle(s) route(s) détectée(s)\n`);
  }
} catch (error) {
  console.error('❌ Erreur rechargement:', error.message);
}
