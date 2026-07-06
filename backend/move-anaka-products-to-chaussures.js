const knex = require('knex');
const knexConfig = require('./knexfile');

const db = knex(knexConfig.development);

async function moveProducts() {
  try {
    console.log('🔍 Recherche des catégories...\n');

    // Trouver la catégorie anaka
    const anakaCategory = await db('categories')
      .where('name', 'anaka')
      .orWhere('slug', 'anaka')
      .first();

    // Trouver la catégorie Chaussures
    const chaussuresCategory = await db('categories')
      .where(function() {
        this.where('name', 'like', '%Chaussures%')
          .orWhere('slug', 'like', '%chaussures%');
      })
      .whereNull('deleted_at')
      .first();

    if (!anakaCategory) {
      console.log('❌ Catégorie "anaka" non trouvée');
      await db.destroy();
      return;
    }

    if (!chaussuresCategory) {
      console.log('❌ Catégorie "Chaussures" non trouvée');
      await db.destroy();
      return;
    }

    console.log('✅ Catégories trouvées:');
    console.log(`   - Anaka: ${anakaCategory.id}`);
    console.log(`   - Chaussures: ${chaussuresCategory.name} (${chaussuresCategory.id})\n`);

    // Trouver les produits liés à anaka
    const products = await db('products')
      .where('category_id', anakaCategory.id)
      .whereNull('deleted_at')
      .select('id', 'name');

    console.log(`📦 Produits à déplacer: ${products.length}\n`);

    if (products.length === 0) {
      console.log('ℹ️ Aucun produit à déplacer');
      await db.destroy();
      return;
    }

    products.forEach((product, index) => {
      console.log(`${index + 1}. ${product.name} (${product.id})`);
    });

    console.log('\n🔄 Déplacement des produits...\n');

    // Déplacer les produits
    const updated = await db('products')
      .where('category_id', anakaCategory.id)
      .whereNull('deleted_at')
      .update({
        category_id: chaussuresCategory.id,
        updated_at: new Date()
      });

    console.log(`✅ ${updated} produit(s) déplacé(s) vers "${chaussuresCategory.name}"!`);

  } catch (error) {
    console.error('❌ Erreur:', error.message);
  } finally {
    await db.destroy();
  }
}

moveProducts();
