const express = require('express');
const app = express();

// Charger les routes admin
const adminRoutes = require('./src/routes/admin/index.js');

// Monter les routes
app.use('/api/admin', adminRoutes);

// Lister toutes les routes
function listRoutes(stack, basePath = '') {
  const routes = [];
  
  stack.forEach((middleware) => {
    if (middleware.route) {
      // Route simple
      const methods = Object.keys(middleware.route.methods).map(m => m.toUpperCase());
      routes.push({
        methods,
        path: basePath + middleware.route.path
      });
    } else if (middleware.name === 'router' && middleware.handle.stack) {
      // Sous-routeur
      const subPath = middleware.regexp.source
        .replace(/\^\\\//, '/')
        .replace(/\\\//g, '/')
        .replace(/\\?.*$/, '')
        .replace(/\(\?=.*$/, '');
      routes.push(...listRoutes(middleware.handle.stack, basePath + subPath));
    }
  });
  
  return routes;
}

console.log('\n📋 ROUTES ADMIN DISPONIBLES:\n');
const routes = listRoutes(adminRoutes.stack, '/api/admin');

// Filtrer les routes stats, coupons, tickets, vendor-applications
const newRoutes = routes.filter(r => 
  r.path.includes('/stats') || 
  r.path.includes('/coupons') || 
  r.path.includes('/tickets') || 
  r.path.includes('/vendor-applications')
);

console.log('🆕 Nouvelles routes trouvées:', newRoutes.length);
newRoutes.forEach((r, idx) => {
  console.log(`${idx + 1}. [${r.methods.join(', ')}] ${r.path}`);
});

if (newRoutes.length === 0) {
  console.log('\n❌ AUCUNE nouvelle route détectée!');
  console.log(`\n📊 Total routes admin: ${routes.length}`);
  console.log('\nPremières 10 routes:');
  routes.slice(0, 10).forEach((r, idx) => {
    console.log(`${idx + 1}. [${r.methods.join(', ')}] ${r.path}`);
  });
} else {
  console.log(`\n✅ Les ${newRoutes.length} nouvelles routes SONT chargées!`);
}

console.log('\n');
