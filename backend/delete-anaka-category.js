const knex = require('knex');
const knexConfig = require('./knexfile');

const db = knex(knexConfig.development);

async function deleteAnakaCategory() {
  try {
    console.log('🔍 Recherche de la catégorie "anaka"...\n');

    // Trouver la catégorie anaka
    const anakaCategory = await db('categories')
      .where('name', 'anaka')
      .orWhere('slug', 'anaka')
      .first();

    if (!anakaCategory) {
      console.log('❌ Catégorie "anaka" non trouvée');
      await db.destroy();
      return;
    }

    console.log('✅ Catégorie "anaka" trouvée:');
    console.log(`   - ID: ${anakaCategory.id}`);
    console.log(`   - Nom: ${anakaCategory.name}`);
    console.log(`   - Slug: ${anakaCategory.slug}\n`);

    // Vérifier s'il y a des produits liés
    const productsCount = await db('products')
      .where('category_id', anakaCategory.id)
      .whereNull('deleted_at')
      .count('* as count')
      .first();

    const count = productsCount.count || 0;
    console.log(`📦 Produits liés: ${count}\n`);

    if (count > 0) {
      console.log('⚠️ Attention: Il y a des produits liés à cette catégorie.');
      console.log('   Ils seront sans catégorie après la suppression.\n');
    }

    // Soft delete de la catégorie
    await db('categories')
      .where('id', anakaCategory.id)
      .update({
        deleted_at: new Date(),
        is_active: false,
        updated_at: new Date()
      });

    console.log('✅ Catégorie "anaka" supprimée avec succès (soft delete)!');
    console.log('   La catégorie est maintenant inactive et ne sera plus affichée.\n');

    // Si vous voulez la supprimer complètement (hard delete), décommentez :
    // await db('categories').where('id', anakaCategory.id).delete();
    // console.log('✅ Catégorie "anaka" supprimée définitivement!');

  } catch (error) {
    console.error('❌ Erreur:', error.message);
  } finally {
    await db.destroy();
  }
}

deleteAnakaCategory();
