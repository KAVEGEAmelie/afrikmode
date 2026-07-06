const db = require('./src/config/database');

(async () => {
  try {
    const productId = '5daa5cca-fffb-49ce-8c59-dd97f369cce3';
    
    const reviews = await db('product_reviews as r')
      .select([
        'r.id',
        'r.rating',
        'r.title',
        'r.comment',
        'r.created_at',
        'u.first_name',
        'u.last_name'
      ])
      .join('users as u', 'r.customer_id', 'u.id')
      .where('r.product_id', productId)
      .where('r.status', 'published')
      .whereNull('r.deleted_at')
      .limit(1);
    
    console.log('📋 Structure de l\'avis brut:');
    console.log(JSON.stringify(reviews[0], null, 2));
    
    console.log('\n📅 Type de created_at:', typeof reviews[0]?.created_at);
    console.log('📅 Valeur de created_at:', reviews[0]?.created_at);
    
    // Test de la conversion en JSON
    const mapped = {
      id: reviews[0].id,
      rating: reviews[0].rating,
      user: {
        first_name: reviews[0].first_name,
        last_name: reviews[0].last_name
      },
      created_at: reviews[0].created_at
    };
    
    console.log('\n📦 Objet mappé:');
    console.log(JSON.stringify(mapped, null, 2));
    
    process.exit(0);
  } catch (err) {
    console.error('❌ Erreur:', err);
    process.exit(1);
  }
})();
