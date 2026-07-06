const axios = require('axios');

async function testSearch() {
  try {
    console.log('🔍 Test recherche produits...\n');
    const response = await axios.get('http://localhost:3001/api/products/search?q=robe');
    console.log('✅ Succès:', response.data);
  } catch (error) {
    console.error('❌ Erreur:', error.response?.data || error.message);
    if (error.response?.data?.stack) {
      console.error('\n📋 Stack trace:', error.response.data.stack);
    }
  }
}

testSearch();
