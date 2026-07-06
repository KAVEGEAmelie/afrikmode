const axios = require('axios');

const API_BASE = 'http://localhost:3001/api';

// Token d'authentification - tu dois le remplacer par un vrai token vendeur
const VENDOR_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImY0ODc2NjRkLWQ5NzYtNDhjYS05NThmLTczMWJlYzQ3NmVhMSIsImVtYWlsIjoia2F2ZWdlYW1lbGllQGdtYWlsLmNvbSIsInJvbGUiOiJ2ZW5kb3IiLCJpYXQiOjE3MzMyODI1MzcsImV4cCI6MTczMzM2ODkzN30.8Y3VDaBkPMmN0P1K9wC0hNUx5dQG1BzTYCz6rOD0vbw'; // À récupérer depuis le localStorage du navigateur

async function testVendorDashboard() {
  console.log('🧪 Test du Dashboard Vendeur\n');
  console.log('='.repeat(60));

  const headers = {
    'Authorization': `Bearer ${VENDOR_TOKEN}`,
    'Content-Type': 'application/json'
  };

  // Test 1: Dashboard Overview
  console.log('\n📊 Test 1: GET /api/vendor/dashboard');
  console.log('-'.repeat(60));
  try {
    const response = await axios.get(`${API_BASE}/vendor/dashboard`, { headers });
    console.log('✅ Status:', response.status);
    console.log('✅ Data:', JSON.stringify(response.data, null, 2));
  } catch (error) {
    console.error('❌ Error:', error.response?.status, error.response?.statusText);
    console.error('❌ Message:', error.response?.data?.message || error.message);
    console.error('❌ Details:', JSON.stringify(error.response?.data, null, 2));
  }

  // Test 2: Produits
  console.log('\n\n📦 Test 2: GET /api/vendor/products');
  console.log('-'.repeat(60));
  try {
    const response = await axios.get(`${API_BASE}/vendor/products`, { headers });
    console.log('✅ Status:', response.status);
    console.log('✅ Total Products:', response.data.total || response.data.data?.length || 0);
  } catch (error) {
    console.error('❌ Error:', error.response?.status, error.response?.statusText);
    console.error('❌ Message:', error.response?.data?.message || error.message);
  }

  // Test 3: Commandes
  console.log('\n\n📦 Test 3: GET /api/vendor/orders');
  console.log('-'.repeat(60));
  try {
    const response = await axios.get(`${API_BASE}/vendor/orders`, { headers });
    console.log('✅ Status:', response.status);
    console.log('✅ Total Orders:', response.data.total || response.data.data?.orders?.length || 0);
  } catch (error) {
    console.error('❌ Error:', error.response?.status, error.response?.statusText);
    console.error('❌ Message:', error.response?.data?.message || error.message);
  }

  // Test 4: Analytics
  console.log('\n\n📈 Test 4: GET /api/vendor/analytics/dashboard');
  console.log('-'.repeat(60));
  try {
    const response = await axios.get(`${API_BASE}/vendor/analytics/dashboard`, { headers });
    console.log('✅ Status:', response.status);
    console.log('✅ Analytics Data:', JSON.stringify(response.data, null, 2).substring(0, 500) + '...');
  } catch (error) {
    console.error('❌ Error:', error.response?.status, error.response?.statusText);
    console.error('❌ Message:', error.response?.data?.message || error.message);
  }

  // Test 5: Profile
  console.log('\n\n👤 Test 5: GET /api/vendor/profile');
  console.log('-'.repeat(60));
  try {
    const response = await axios.get(`${API_BASE}/vendor/profile`, { headers });
    console.log('✅ Status:', response.status);
    console.log('✅ Profile:', response.data.data?.email);
  } catch (error) {
    console.error('❌ Error:', error.response?.status, error.response?.statusText);
    console.error('❌ Message:', error.response?.data?.message || error.message);
  }

  console.log('\n' + '='.repeat(60));
  console.log('✅ Tests terminés\n');
}

// Exécuter les tests
testVendorDashboard().catch(console.error);
