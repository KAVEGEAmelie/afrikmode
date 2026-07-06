const express = require('express');

console.log('\n📋 CHARGEMENT DES ROUTES ADMIN\n');

// Simuler le chargement
const adminIndex = require('./src/routes/admin/index.js');

console.log('✅ Module admin/index.js chargé');
console.log('Type:', typeof adminIndex);
console.log('Est un Router?', adminIndex.constructor.name === 'router');

// Afficher la pile des routes
if (adminIndex.stack) {
  console.log(`\n📚 ${adminIndex.stack.length} route(s) montée(s):\n`);
  adminIndex.stack.forEach((layer, idx) => {
    if (layer.route) {
      const methods = Object.keys(layer.route.methods).map(m => m.toUpperCase()).join(', ');
      console.log(`${idx + 1}. [${methods}] ${layer.route.path}`);
    } else if (layer.name === 'router') {
      console.log(`${idx + 1}. [ROUTER] ${layer.regexp}`);
      if (layer.handle && layer.handle.stack) {
        layer.handle.stack.forEach(sublayer => {
          if (sublayer.route) {
            const methods = Object.keys(sublayer.route.methods).map(m => m.toUpperCase()).join(', ');
            console.log(`   └─ [${methods}] ${sublayer.route.path}`);
          }
        });
      }
    }
  });
} else {
  console.log('⚠️ Pas de stack trouvée');
}

// Tester le chargement des fichiers de route individuels
console.log('\n🔍 TEST DE CHARGEMENT INDIVIDUEL:\n');

const filesToTest = [
  './src/routes/admin/adminStats.js',
  './src/routes/admin/adminCoupons.js',
  './src/routes/admin/adminTickets.js',
  './src/routes/admin/adminVendorApplications.js'
];

filesToTest.forEach(file => {
  try {
    const route = require(file);
    console.log(`✅ ${file.split('/').pop()}`);
    if (route.stack) {
      route.stack.forEach(layer => {
        if (layer.route) {
          const methods = Object.keys(layer.route.methods).map(m => m.toUpperCase()).join(', ');
          console.log(`   └─ [${methods}] ${layer.route.path}`);
        }
      });
    }
  } catch (error) {
    console.log(`❌ ${file.split('/').pop()}: ${error.message}`);
  }
});

console.log('\n');
