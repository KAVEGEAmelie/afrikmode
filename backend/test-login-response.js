const axios = require('axios');

async function testLogin() {
  try {
    console.log('\n🔐 TEST LOGIN\n');
    
    const response = await axios.post('http://localhost:3001/api/auth/login', {
      email: 'ameliekavege8@gmail.com',
      password: 'Customer123!'
    });
    
    console.log('📊 Réponse complète:');
    console.log(JSON.stringify(response.data, null, 2));
    
    console.log('\n✅ Token extrait:', response.data.data?.access_token || response.data.data?.token || response.data.token);
    
  } catch (error) {
    console.error('❌ Erreur:', error.response?.data || error.message);
  }
}

testLogin();
