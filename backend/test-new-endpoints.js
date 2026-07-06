const axios = require('axios');

const BASE_URL = 'http://localhost:3001/api';
let adminToken = null;

async function login() {
  const response = await axios.post(`${BASE_URL}/auth/login`, {
    email: 'manager@afrikmode.com',
    password: 'Admin123!'
  });
  return response.data.data.token;
}

async function testEndpoints() {
  console.log('\n🧪 TEST DES NOUVEAUX ENDPOINTS\n');
  
  // Login
  console.log('🔐 Connexion admin...');
  adminToken = await login();
  console.log('✅ Token obtenu\n');
  
  const headers = { Authorization: `Bearer ${adminToken}` };
  
  // Test Stats
  try {
    console.log('📊 Test GET /api/admin/stats');
    const stats = await axios.get(`${BASE_URL}/admin/stats`, { headers });
    console.log('✅ Stats:', stats.data.success ? 'OK' : 'FAIL');
  } catch (error) {
    console.log('❌ Stats:', error.response?.status || error.message);
  }
  
  // Test Coupons
  try {
    console.log('🎟️  Test GET /api/admin/coupons');
    const coupons = await axios.get(`${BASE_URL}/admin/coupons`, { headers });
    console.log('✅ Coupons:', coupons.data.success ? 'OK' : 'FAIL');
  } catch (error) {
    console.log('❌ Coupons:', error.response?.status || error.message);
  }
  
  // Test Tickets
  try {
    console.log('🎫 Test GET /api/admin/tickets');
    const tickets = await axios.get(`${BASE_URL}/admin/tickets`, { headers });
    console.log('✅ Tickets:', tickets.data.success ? 'OK' : 'FAIL');
  } catch (error) {
    console.log('❌ Tickets:', error.response?.status || error.message);
  }
  
  // Test Vendor Applications
  try {
    console.log('📋 Test GET /api/admin/vendor-applications');
    const apps = await axios.get(`${BASE_URL}/admin/vendor-applications`, { headers });
    console.log('✅ Vendor Applications:', apps.data.success ? 'OK' : 'FAIL');
  } catch (error) {
    console.log('❌ Vendor Applications:', error.response?.status || error.message);
  }
  
  // Test Recherche
  try {
    console.log('🔍 Test GET /api/products/search');
    const search = await axios.get(`${BASE_URL}/products/search?q=robe`);
    console.log('✅ Search:', search.data.success ? 'OK' : 'FAIL');
  } catch (error) {
    console.log('❌ Search:', error.response?.status || error.message);
  }
  
  console.log('\n✅ TESTS TERMINÉS\n');
}

testEndpoints().catch(err => {
  console.error('\n❌ ERREUR:', err.message);
  process.exit(1);
});
