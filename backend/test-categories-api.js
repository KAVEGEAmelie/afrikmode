const axios = require('axios');

const API_URL = process.env.API_URL || 'http://localhost:5000/api';

async function testCategoriesAPI() {
  try {
    console.log('🔍 Test de l\'API des catégories...\n');
    console.log(`📡 URL: ${API_URL}/categories?active=true\n`);

    const response = await axios.get(`${API_URL}/categories?active=true`);

    console.log(`✅ Statut: ${response.status}`);
    console.log(`📦 Type de réponse: ${typeof response.data}`);

    const categories = Array.isArray(response.data) ? response.data : response.data.data || [];
    console.log(`📊 Nombre de catégories: ${categories.length}\n`);

    console.log('📋 Catégories retournées:\n');
    categories.forEach((cat, index) => {
      console.log(`${index + 1}. ${cat.name}`);
      console.log(`   - ID: ${cat.id}`);
      console.log(`   - Image: ${cat.imageUrl || cat.image_url || 'N/A'}`);
      console.log(`   - Produits: ${cat.productsCount || cat.products_count || 0}`);
      console.log('');
    });

    // Vérifier si "anaka" est dans les résultats
    const anakaCategory = categories.find(cat =>
      cat.name.toLowerCase().includes('anaka')
    );

    if (anakaCategory) {
      console.log('✅ Catégorie "anaka" trouvée dans l\'API:');
      console.log(JSON.stringify(anakaCategory, null, 2));
    } else {
      console.log('❌ Catégorie "anaka" NON trouvée dans l\'API');
    }

    // Vérifier si "chaussures" est dans les résultats
    const chaussuresCategory = categories.find(cat =>
      cat.name.toLowerCase().includes('chaussure')
    );

    if (chaussuresCategory) {
      console.log('\n✅ Catégorie "chaussures" trouvée dans l\'API:');
      console.log(JSON.stringify(chaussuresCategory, null, 2));
    }

  } catch (error) {
    if (error.response) {
      console.error('❌ Erreur API:', error.response.status, error.response.data);
    } else if (error.request) {
      console.error('❌ Pas de réponse du serveur. Le serveur est-il démarré?');
      console.error('   Essayez: cd backend && npm start');
    } else {
      console.error('❌ Erreur:', error.message);
    }
  }
}

testCategoriesAPI();
