const axios = require('axios');

const API_BASE = 'http://localhost:3001/api';
const email = 'kavegeamelie@gmail.com';
const password = 'Vendor123!';

async function testMarketing() {
  try {
    // Login
    const loginRes = await axios.post(`${API_BASE}/auth/login`, { email, password });
    const token = loginRes.data.data.token;
    const headers = { 'Authorization': `Bearer ${token}` };

    console.log('🎯 Test Marketing Coupons');
    console.log('='.repeat(60));

    const response = await axios.get(`${API_BASE}/vendor/marketing/coupons`, { headers });
    console.log('✅ Status:', response.status);
    console.log('✅ Response:', JSON.stringify(response.data, null, 2));

  } catch (error) {
    console.error('❌ Error:', error.response?.status);
    console.error('❌ Message:', error.response?.data?.message);
    console.error('❌ SQL:', error.response?.data?.error || error.response?.data);
  }
}

testMarketing();
