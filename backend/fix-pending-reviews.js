/**
 * Script pour mettre à jour les avis en statut 'pending' vers 'published'
 * À exécuter une seule fois pour corriger les avis existants
 */

const db = require('./src/config/database');

async function fixPendingReviews() {
  try {
    console.log('🔧 Mise à jour des avis en attente...');

    // Compter les avis en pending
    const [countBefore] = await db('product_reviews')
      .where('status', 'pending')
      .whereNull('deleted_at')
      .count('* as count');

    console.log(`📊 Avis en attente trouvés: ${countBefore.count}`);

    // Mettre à jour tous les avis pending vers published
    const updated = await db('product_reviews')
      .where('status', 'pending')
      .whereNull('deleted_at')
      .update({
        status: 'published',
        updated_at: db.fn.now()
      });

    console.log(`✅ ${updated} avis mis à jour vers 'published'`);

    // Vérifier
    const [countAfter] = await db('product_reviews')
      .where('status', 'pending')
      .whereNull('deleted_at')
      .count('* as count');

    console.log(`📊 Avis en attente restants: ${countAfter.count}`);

    // Mettre à jour les statistiques des produits concernés
    const products = await db('product_reviews')
      .distinct('product_id')
      .whereNull('deleted_at');

    console.log(`📦 Mise à jour des statistiques pour ${products.length} produits...`);

    for (const { product_id } of products) {
      const [stats] = await db('product_reviews')
        .select([
          db.raw('COUNT(*) as total_reviews'),
          db.raw('AVG(rating) as average_rating')
        ])
        .where('product_id', product_id)
        .where('status', 'published')
        .whereNull('deleted_at');

      await db('products')
        .where({ id: product_id })
        .update({
          average_rating: parseFloat(stats.average_rating) || 0,
          reviews_count: parseInt(stats.total_reviews) || 0
        });
    }

    console.log('✅ Statistiques des produits mises à jour');
    console.log('🎉 Terminé !');

    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur:', error);
    process.exit(1);
  }
}

fixPendingReviews();
