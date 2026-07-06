const express = require('express');
const app = express();

app.use(express.json());

// Simuler l'auth middleware
const fakeAuth = (req, res, next) => {
  req.user = { id: '123', role: 'super_admin' };
  next();
};

// Charger directement les 4 nouvelles routes
console.log('\n🔄 Chargement des routes...\n');

try {
  const statsRoutes = require('./src/routes/admin/adminStats.js');
  console.log('✅ statsRoutes chargé');
  app.use('/api/admin/stats', fakeAuth, statsRoutes);
} catch (e) {
  console.error('❌ statsRoutes:', e.message);
}

try {
  const couponsRoutes = require('./src/routes/admin/adminCoupons.js');
  console.log('✅ couponsRoutes chargé');
  app.use('/api/admin/coupons', fakeAuth, couponsRoutes);
} catch (e) {
  console.error('❌ couponsRoutes:', e.message);
}

try {
  const ticketsRoutes = require('./src/routes/admin/adminTickets.js');
  console.log('✅ ticketsRoutes chargé');
  app.use('/api/admin/tickets', fakeAuth, ticketsRoutes);
} catch (e) {
  console.error('❌ ticketsRoutes:', e.message);
}

try {
  const vendorApplicationsRoutes = require('./src/routes/admin/adminVendorApplications.js');
  console.log('✅ vendorApplicationsRoutes chargé');
  app.use('/api/admin/vendor-applications', fakeAuth, vendorApplicationsRoutes);
} catch (e) {
  console.error('❌ vendorApplicationsRoutes:', e.message);
}

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found', path: req.path });
});

// Démarrer le serveur de test
const PORT = 3002;
app.listen(PORT, () => {
  console.log(`\n🚀 Serveur de test sur http://localhost:${PORT}`);
  console.log('\n📋 Endpoints disponibles:');
  console.log('  GET http://localhost:3002/api/admin/stats');
  console.log('  GET http://localhost:3002/api/admin/coupons');
  console.log('  GET http://localhost:3002/api/admin/tickets');
  console.log('  GET http://localhost:3002/api/admin/vendor-applications');
  console.log('\n💡 Tester avec: curl http://localhost:3002/api/admin/stats\n');
});
