const axios = require('axios');

async function testAdminEndpoints() {
  console.log('\n🔍 TEST DÉTAILLÉ DES ENDPOINTS ADMIN\n');
  
  // 1. Login
  console.log('1️⃣  Login admin...');
  let token;
  try {
    const loginResp = await axios.post('http://localhost:3001/api/auth/login', {
      email: 'admin@test.com',
      password: 'AfrikMode2024!'
    });
    token = loginResp.data.data.token;
    console.log(`✅ Login OK, token: ${token.substring(0, 30)}...\n`);
  } catch (error) {
    console.error(`❌ Login échoué:`, error.response?.data || error.message);
    process.exit(1);
  }
  
  // 2. Test des endpoints
  const endpoints = [
    { name: 'Dashboard (ancien)', url: '/api/admin/dashboard' },
    { name: 'Stats (nouveau)', url: '/api/admin/stats' },
    { name: 'Coupons (nouveau)', url: '/api/admin/coupons' },
    { name: 'Tickets (nouveau)', url: '/api/admin/tickets' },
    { name: 'Vendor Applications (nouveau)', url: '/api/admin/vendor-applications' }
  ];
  
  for (const endpoint of endpoints) {
    console.log(`\n📍 Test: ${endpoint.name}`);
    console.log(`   URL: ${endpoint.url}`);
    
    try {
      const resp = await axios.get(`http://localhost:3001${endpoint.url}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log(`   ✅ Code: ${resp.status}`);
      console.log(`   📦 Keys:`, Object.keys(resp.data).join(', '));
    } catch (error) {
      const status = error.response?.status;
      const data = error.response?.data;
      console.log(`   ❌ Code: ${status}`);
      if (data) {
        console.log(`   📦 Erreur:`, JSON.stringify(data, null, 2));
      } else {
        console.log(`   📦 Message:`, error.message);
      }
    }
  }
  
  console.log('\n✅ Tests terminés\n');
}

testAdminEndpoints().catch(console.error);
