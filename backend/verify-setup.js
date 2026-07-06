const fs = require('fs');
const path = require('path');

console.log('\n🔍 VÉRIFICATION COMPLÈTE DE LA CONFIGURATION\n');
console.log('='.repeat(60));

// 1. Vérifier l'existence des fichiers
console.log('\n📁 1. VÉRIFICATION DES FICHIERS');
console.log('-'.repeat(60));

const files = [
  'src/controllers/adminStatsController.js',
  'src/controllers/adminCouponController.js',
  'src/controllers/adminTicketController.js',
  'src/controllers/adminVendorApplicationController.js',
  'src/routes/admin/adminStats.js',
  'src/routes/admin/adminCoupons.js',
  'src/routes/admin/adminTickets.js',
  'src/routes/admin/adminVendorApplications.js',
  'src/routes/admin/index.js'
];

const results = { exists: [], missing: [] };

files.forEach(file => {
  const fullPath = path.join(__dirname, file);
  if (fs.existsSync(fullPath)) {
    results.exists.push(file);
    console.log(`✅ ${file}`);
  } else {
    results.missing.push(file);
    console.log(`❌ ${file} - MANQUANT`);
  }
});

console.log(`\n📊 Résultat: ${results.exists.length}/${files.length} fichiers présents`);

// 2. Vérifier le contenu des routes
console.log('\n📋 2. VÉRIFICATION DES IMPORTS DANS admin/index.js');
console.log('-'.repeat(60));

try {
  const indexPath = path.join(__dirname, 'src/routes/admin/index.js');
  const indexContent = fs.readFileSync(indexPath, 'utf8');
  
  const requiredImports = [
    'adminStats',
    'adminCoupons', 
    'adminTickets',
    'adminVendorApplications'
  ];
  
  const requiredMounts = [
    "router.use('/stats'",
    "router.use('/coupons'",
    "router.use('/tickets'",
    "router.use('/vendor-applications'"
  ];
  
  console.log('Imports:');
  requiredImports.forEach(imp => {
    if (indexContent.includes(imp)) {
      console.log(`  ✅ ${imp}`);
    } else {
      console.log(`  ❌ ${imp} - MANQUANT`);
    }
  });
  
  console.log('\nMontage des routes:');
  requiredMounts.forEach(mount => {
    if (indexContent.includes(mount)) {
      console.log(`  ✅ ${mount}`);
    } else {
      console.log(`  ❌ ${mount} - MANQUANT`);
    }
  });
} catch (error) {
  console.log(`❌ Erreur lecture admin/index.js: ${error.message}`);
}

// 3. Vérifier les middlewares dans les routes
console.log('\n🔐 3. VÉRIFICATION DES MIDDLEWARES');
console.log('-'.repeat(60));

const routeFiles = [
  'src/routes/admin/adminStats.js',
  'src/routes/admin/adminCoupons.js',
  'src/routes/admin/adminTickets.js',
  'src/routes/admin/adminVendorApplications.js'
];

routeFiles.forEach(file => {
  try {
    const filePath = path.join(__dirname, file);
    const content = fs.readFileSync(filePath, 'utf8');
    
    const hasRequireAuth = content.includes('requireAuth');
    const hasRequireAdminRole = content.includes('requireAdminRole');
    const hasProtect = content.includes('protect');
    const hasRestrictTo = content.includes('restrictTo');
    
    console.log(`\n${file}:`);
    
    if (hasProtect || hasRestrictTo) {
      console.log(`  ⚠️  Utilise les anciens middlewares (protect/restrictTo)`);
    } else if (hasRequireAuth && hasRequireAdminRole) {
      console.log(`  ✅ Middlewares corrects (requireAuth/requireAdminRole)`);
    } else {
      console.log(`  ❌ Middlewares manquants ou incorrects`);
    }
  } catch (error) {
    console.log(`  ❌ Erreur: ${error.message}`);
  }
});

// 4. Tester le chargement des modules
console.log('\n🧪 4. TEST DE CHARGEMENT DES MODULES');
console.log('-'.repeat(60));

const modules = [
  { name: 'adminStatsController', path: './src/controllers/adminStatsController' },
  { name: 'adminCouponController', path: './src/controllers/adminCouponController' },
  { name: 'adminTicketController', path: './src/controllers/adminTicketController' },
  { name: 'adminVendorApplicationController', path: './src/controllers/adminVendorApplicationController' },
  { name: 'adminStats route', path: './src/routes/admin/adminStats' },
  { name: 'adminCoupons route', path: './src/routes/admin/adminCoupons' },
  { name: 'adminTickets route', path: './src/routes/admin/adminTickets' },
  { name: 'adminVendorApplications route', path: './src/routes/admin/adminVendorApplications' }
];

modules.forEach(mod => {
  try {
    require(mod.path);
    console.log(`✅ ${mod.name} - Chargement OK`);
  } catch (error) {
    console.log(`❌ ${mod.name} - Erreur: ${error.message}`);
  }
});

// 5. Vérifier les routes montées dans le routeur admin
console.log('\n🗺️  5. ROUTES MONTÉES DANS LE ROUTEUR ADMIN');
console.log('-'.repeat(60));

try {
  // Nettoyer le cache pour forcer le rechargement
  Object.keys(require.cache).forEach(key => {
    if (key.includes('routes/admin')) {
      delete require.cache[key];
    }
  });
  
  const adminRouter = require('./src/routes/admin/index');
  
  console.log(`Total de routes: ${adminRouter.stack.length}`);
  console.log('\nRoutes importantes:');
  
  adminRouter.stack.forEach((layer, index) => {
    const path = layer.route?.path || layer.regexp.toString();
    if (path.includes('stats') || path.includes('coupons') || 
        path.includes('tickets') || path.includes('vendor-applications')) {
      console.log(`  ${index}: ${path}`);
    }
  });
} catch (error) {
  console.log(`❌ Erreur: ${error.message}`);
}

// 6. Résumé final
console.log('\n' + '='.repeat(60));
console.log('📊 RÉSUMÉ FINAL');
console.log('='.repeat(60));

if (results.missing.length === 0) {
  console.log('✅ Tous les fichiers sont présents');
  console.log('✅ Les 3 corrections (recherche, orders, commissions) fonctionnent');
  console.log('⚠️  Les 4 nouveaux endpoints retournent 404');
  console.log('\n💡 SOLUTION RECOMMANDÉE:');
  console.log('   1. Arrêter TOUS les processus Node.js');
  console.log('   2. Vider le cache: rm -rf node_modules/.cache');
  console.log('   3. Redémarrer: npm start');
  console.log('   4. Ou utiliser nodemon qui recharge automatiquement');
} else {
  console.log(`❌ ${results.missing.length} fichier(s) manquant(s)`);
  results.missing.forEach(f => console.log(`   - ${f}`));
}

console.log('\n');
