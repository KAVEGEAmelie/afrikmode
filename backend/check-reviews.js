const db = require('./src/config/database');

(async () => {
  try {
    console.log('=== VÉRIFICATION DES AVIS ===\n');
    
    // Tous les avis
    const allReviews = await db('product_reviews')
      .select('id', 'customer_id', 'product_id', 'rating', 'status')
      .whereNull('deleted_at');
    
    console.log(`📊 Total avis dans la base: ${allReviews.length}`);
    allReviews.forEach(r => {
      console.log(`  - ID: ${r.id.substring(0,8)}..., Customer: ${r.customer_id.substring(0,8)}..., Rating: ${r.rating}, Status: ${r.status}`);
    });
    
    // Avis de Jean Dupont
    const userId = 'd238b043-1c04-47d2-a92d-f967e2a9ac70';
    const userReviews = await db('product_reviews')
      .select('*')
      .where('customer_id', userId)
      .whereNull('deleted_at');
    
    console.log(`\n👤 Avis pour l'utilisateur Jean Dupont (${userId.substring(0,8)}...): ${userReviews.length}`);
    userReviews.forEach(r => {
      console.log(`  - Produit: ${r.product_id.substring(0,8)}..., Rating: ${r.rating}, Status: ${r.status}, Créé: ${r.created_at}`);
    });
    
    // Vérifier si l'utilisateur existe
    const user = await db('users')
      .select('id', 'first_name', 'last_name', 'email')
      .where('id', userId)
      .first();
    
    console.log(`\n✅ Utilisateur trouvé: ${user ? `${user.first_name} ${user.last_name} (${user.email})` : 'NON TROUVÉ'}`);
    
    process.exit(0);
  } catch (err) {
    console.error('❌ Erreur:', err);
    process.exit(1);
  }
})();
