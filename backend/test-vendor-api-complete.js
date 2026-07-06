const axios = require('axios');

const API_BASE = 'http://localhost:3001/api';

// Compte vendeur de test
const VENDOR_CREDENTIALS = {
  email: 'kavegeamelie@gmail.com',
  password: 'Vendor123!'
};

let authToken = '';

async function login() {
  console.log('🔐 Connexion avec le compte vendeur...');
  try {
    const response = await axios.post(`${API_BASE}/auth/login`, VENDOR_CREDENTIALS);
    authToken = response.data.data.token;
    console.log('✅ Connexion réussie');
    console.log('📝 Token:', authToken.substring(0, 50) + '...');
    return true;
  } catch (error) {
    console.error('❌ Erreur de connexion:', error.response?.data?.message || error.message);
    return false;
  }
}

async function testVendorDashboard() {
  console.log('\n🧪 Test du Dashboard Vendeur');
  console.log('='.repeat(70));

  // Se connecter d'abord
  const loginSuccess = await login();
  if (!loginSuccess) {
    console.error('❌ Impossible de continuer sans authentification');
    return;
  }

  const headers = {
    'Authorization': `Bearer ${authToken}`,
    'Content-Type': 'application/json'
  };

  // Test 1: Dashboard Overview
  console.log('\n📊 Test 1: GET /api/vendor/dashboard');
  console.log('-'.repeat(70));
  try {
    const response = await axios.get(`${API_BASE}/vendor/dashboard`, { headers });
    console.log('✅ Status:', response.status);
    const stats = response.data.data.stats;
    console.log('✅ Dashboard Stats:');
    console.log(`   - Revenus Totaux: ${stats.totalSales?.toLocaleString('fr-FR') || 0} FCFA`);
    console.log(`   - Commandes: ${stats.totalOrders || 0}`);
    console.log(`   - Produits: ${stats.totalProducts || 0}`);
    console.log(`   - Commandes en attente: ${stats.pendingOrders || 0}`);
    console.log(`   - Clients actifs: ${stats.activeCustomers || 0}`);
    console.log(`   - Note moyenne: ${stats.averageRating || 0}/5`);
  } catch (error) {
    console.error('❌ Error:', error.response?.status, error.response?.statusText);
    console.error('❌ Message:', error.response?.data?.message || error.message);
    if (error.response?.data?.error) {
      console.error('❌ Details:', error.response.data.error);
    }
  }

  // Test 2: Produits
  console.log('\n\n📦 Test 2: GET /api/vendor/products');
  console.log('-'.repeat(70));
  try {
    const response = await axios.get(`${API_BASE}/vendor/products?limit=5`, { headers });
    console.log('✅ Status:', response.status);
    const data = response.data.data || response.data;
    console.log(`✅ Total Products: ${data.total || data.products?.length || 0}`);
    if (data.products && data.products.length > 0) {
      console.log('✅ Premiers produits:');
      data.products.slice(0, 3).forEach((p, i) => {
        console.log(`   ${i + 1}. ${p.name} - ${p.price} FCFA (Stock: ${p.stock_quantity || 0})`);
      });
    }
  } catch (error) {
    console.error('❌ Error:', error.response?.status, error.response?.statusText);
    console.error('❌ Message:', error.response?.data?.message || error.message);
    if (error.response?.data?.error) {
      console.error('❌ SQL Error:', error.response.data.error);
    }
  }

  // Test 3: Commandes
  console.log('\n\n📦 Test 3: GET /api/vendor/orders');
  console.log('-'.repeat(70));
  try {
    const response = await axios.get(`${API_BASE}/vendor/orders?limit=5`, { headers });
    console.log('✅ Status:', response.status);
    const data = response.data.data || response.data;
    console.log(`✅ Total Orders: ${data.total || data.orders?.length || 0}`);
    if (data.orders && data.orders.length > 0) {
      console.log('✅ Premières commandes:');
      data.orders.slice(0, 3).forEach((o, i) => {
        console.log(`   ${i + 1}. #${o.order_number || o.id} - ${o.total_amount} FCFA (${o.status})`);
      });
    }
  } catch (error) {
    console.error('❌ Error:', error.response?.status, error.response?.statusText);
    console.error('❌ Message:', error.response?.data?.message || error.message);
    if (error.response?.data?.error) {
      console.error('❌ SQL Error:', error.response.data.error);
    }
  }

  // Test 4: Analytics
  console.log('\n\n📈 Test 4: GET /api/vendor/analytics/dashboard');
  console.log('-'.repeat(70));
  try {
    const response = await axios.get(`${API_BASE}/vendor/analytics/dashboard`, { headers });
    console.log('✅ Status:', response.status);
    console.log('✅ Analytics chargées avec succès');
  } catch (error) {
    console.error('❌ Error:', error.response?.status, error.response?.statusText);
    console.error('❌ Message:', error.response?.data?.message || error.message);
    if (error.response?.data?.error) {
      console.error('❌ SQL Error:', error.response.data.error);
    }
  }

  // Test 5: Profile
  console.log('\n\n👤 Test 5: GET /api/vendor/profile');
  console.log('-'.repeat(70));
  try {
    const response = await axios.get(`${API_BASE}/vendor/profile`, { headers });
    console.log('✅ Status:', response.status);
    const profile = response.data.data;
    console.log(`✅ Profile: ${profile.first_name} ${profile.last_name} (${profile.email})`);
    console.log(`✅ Boutiques: ${profile.stores?.length || 0}`);
    if (profile.stores && profile.stores.length > 0) {
      profile.stores.forEach((store, i) => {
        console.log(`   ${i + 1}. ${store.name} (${store.status})`);
      });
    }
  } catch (error) {
    console.error('❌ Error:', error.response?.status, error.response?.statusText);
    console.error('❌ Message:', error.response?.data?.message || error.message);
  }

  // Test 6: Reviews
  console.log('\n\n⭐ Test 6: GET /api/vendor/reviews');
  console.log('-'.repeat(70));
  try {
    const response = await axios.get(`${API_BASE}/vendor/reviews?limit=3`, { headers });
    console.log('✅ Status:', response.status);
    const data = response.data.data || response.data;
    console.log(`✅ Total Reviews: ${data.pagination?.total || data.reviews?.length || 0}`);
  } catch (error) {
    console.error('❌ Error:', error.response?.status, error.response?.statusText);
    console.error('❌ Message:', error.response?.data?.message || error.message);
    if (error.response?.data?.error) {
      console.error('❌ SQL Error:', error.response.data.error);
    }
  }

  // Test 7: Marketing
  console.log('\n\n🎯 Test 7: GET /api/vendor/marketing/coupons');
  console.log('-'.repeat(70));
  try {
    const response = await axios.get(`${API_BASE}/vendor/marketing/coupons`, { headers });
    console.log('✅ Status:', response.status);
    const data = response.data.data || response.data;
    console.log(`✅ Total Coupons: ${data.total || data.coupons?.length || 0}`);
  } catch (error) {
    console.error('❌ Error:', error.response?.status, error.response?.statusText);
    console.error('❌ Message:', error.response?.data?.message || error.message);
    if (error.response?.data?.error) {
      console.error('❌ SQL Error:', error.response.data.error);
    }
  }

  // Test 8: Inventory
  console.log('\n\n📊 Test 8: GET /api/vendor/inventory/stock-levels');
  console.log('-'.repeat(70));
  try {
    const response = await axios.get(`${API_BASE}/vendor/inventory/stock-levels`, { headers });
    console.log('✅ Status:', response.status);
    console.log('✅ Inventory data loaded');
  } catch (error) {
    console.error('❌ Error:', error.response?.status, error.response?.statusText);
    console.error('❌ Message:', error.response?.data?.message || error.message);
    if (error.response?.data?.error) {
      console.error('❌ SQL Error:', error.response.data.error);
    }
  }

  console.log('\n' + '='.repeat(70));
  console.log('✅ Tests terminés\n');
}

// Exécuter les tests
testVendorDashboard().catch(console.error);
