const db = require('./src/config/database');

async function testCreatedAt() {
  try {
    // Test 1: Vérifier le format de created_at dans la base
    console.log('\n=== TEST 1: Format created_at dans la base ===');
    const review = await db('product_reviews')
      .select('id', 'rating', 'title', 'created_at', 'updated_at')
      .first();
    
    console.log('Review brut:', review);
    console.log('created_at type:', typeof review.created_at);
    console.log('created_at value:', review.created_at);
    console.log('created_at constructor:', review.created_at?.constructor?.name);

    // Test 2: Simuler ce que fait le contrôleur
    console.log('\n=== TEST 2: Format après mapping (contrôleur) ===');
    const mapped = {
      id: review.id,
      rating: review.rating,
      title: review.title,
      created_at: review.created_at
    };
    console.log('Objet mappé:', mapped);
    console.log('created_at après mapping:', mapped.created_at);

    // Test 3: JSON.stringify (ce que fait Express)
    console.log('\n=== TEST 3: Après JSON.stringify (réponse API) ===');
    const jsonString = JSON.stringify(mapped);
    console.log('JSON string:', jsonString);
    
    // Test 4: JSON.parse (ce que reçoit Angular)
    console.log('\n=== TEST 4: Après JSON.parse (Angular reçoit) ===');
    const parsed = JSON.parse(jsonString);
    console.log('Objet parsé:', parsed);
    console.log('created_at reçu par Angular:', parsed.created_at);
    console.log('Type:', typeof parsed.created_at);

    // Test 5: Query complète comme dans getProductReviews
    console.log('\n=== TEST 5: Query complète avec JOIN ===');
    const fullQuery = await db('product_reviews as pr')
      .leftJoin('users as u', 'pr.customer_id', 'u.id')
      .select([
        'pr.id',
        'pr.rating',
        'pr.title',
        'pr.comment',
        'pr.media_urls',
        'pr.verified_purchase',
        'pr.helpful_count',
        'pr.not_helpful_count',
        'pr.seller_response as vendor_response',
        'pr.seller_response_date as vendor_response_date',
        'pr.created_at',
        'u.first_name',
        'u.last_name',
        'u.avatar'
      ])
      .where('pr.status', 'published')
      .whereNull('pr.deleted_at')
      .first();

    console.log('Query complète result:', fullQuery);
    console.log('created_at dans query complète:', fullQuery.created_at);
    console.log('Type:', typeof fullQuery.created_at);

    // Test 6: Format après mapping complet
    const fullMapped = {
      id: fullQuery.id,
      rating: fullQuery.rating,
      title: fullQuery.title,
      comment: fullQuery.comment,
      images: fullQuery.media_urls && typeof fullQuery.media_urls === 'string' && fullQuery.media_urls.trim() !== '' 
        ? JSON.parse(fullQuery.media_urls) 
        : [],
      verified_purchase: fullQuery.verified_purchase,
      helpful_count: fullQuery.helpful_count || 0,
      not_helpful_count: fullQuery.not_helpful_count || 0,
      vendor_response: fullQuery.vendor_response,
      vendor_response_date: fullQuery.vendor_response_date,
      user: {
        first_name: fullQuery.first_name,
        last_name: fullQuery.last_name,
        avatar: fullQuery.avatar
      },
      created_at: fullQuery.created_at
    };

    console.log('\n=== TEST 6: Objet final mappé ===');
    console.log(JSON.stringify(fullMapped, null, 2));

    process.exit(0);
  } catch (error) {
    console.error('Erreur:', error);
    process.exit(1);
  }
}

testCreatedAt();
