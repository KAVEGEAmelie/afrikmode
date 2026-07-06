const axios = require('axios');

const productId = '5daa5cca-fffb-49ce-8c59-dd97f369cce3';
const baseUrl = 'http://localhost:3001/api';

async function testStatsAPI() {
  try {
    console.log('\n=== TEST API Stats ===');
    console.log(`URL: ${baseUrl}/reviews/product/${productId}/stats`);
    
    const response = await axios.get(`${baseUrl}/reviews/product/${productId}/stats`);
    
    console.log('\n✅ Réponse API:');
    console.log(JSON.stringify(response.data, null, 2));
    
    if (response.data.success && response.data.data) {
      const stats = response.data.data;
      console.log('\n📊 Stats extraites:');
      console.log('- total_reviews:', stats.total_reviews);
      console.log('- average_rating:', stats.average_rating);
      console.log('- rating_distribution:', stats.rating_distribution);
    }
    
    console.log('\n=== TEST API Reviews List ===');
    console.log(`URL: ${baseUrl}/reviews/product/${productId}`);
    
    const reviewsResponse = await axios.get(`${baseUrl}/reviews/product/${productId}`);
    console.log('\n✅ Réponse API Reviews:');
    console.log('- Nombre d\'avis:', reviewsResponse.data.data?.length || 0);
    
    if (reviewsResponse.data.data && reviewsResponse.data.data.length > 0) {
      const firstReview = reviewsResponse.data.data[0];
      console.log('\n📝 Premier avis:');
      console.log('- ID:', firstReview.id);
      console.log('- Rating:', firstReview.rating);
      console.log('- Title:', firstReview.title);
      console.log('- created_at:', firstReview.created_at);
      console.log('- created_at type:', typeof firstReview.created_at);
      console.log('- User:', firstReview.user?.first_name, firstReview.user?.last_name);
    }
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur:', error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    }
    process.exit(1);
  }
}

testStatsAPI();
