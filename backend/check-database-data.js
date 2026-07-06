/**
 * Script pour vérifier les données dans la base de données
 */
const knex = require('./src/config/database');

async function checkDatabaseData() {
  try {
    console.log('🔍 Vérification des données dans la base de données...\n');

    // Vérifier les utilisateurs
    const users = await knex('users').whereNull('deleted_at');
    console.log(`📊 Utilisateurs: ${users.length} trouvé(s)`);
    if (users.length > 0) {
      const usersByRole = await knex('users')
        .whereNull('deleted_at')
        .groupBy('role')
        .select('role', knex.raw('count(*) as count'));
      usersByRole.forEach(stat => {
        console.log(`   - ${stat.role}: ${stat.count}`);
      });
    }

    // Vérifier les catégories
    const categories = await knex('categories').whereNull('deleted_at');
    console.log(`\n📂 Catégories: ${categories.length} trouvée(s)`);
    if (categories.length > 0) {
      const activeCategories = await knex('categories')
        .where('is_active', true)
        .whereNull('deleted_at')
        .count('* as count')
        .first();
      console.log(`   - Actives: ${activeCategories.count}`);
      
      const rootCategories = await knex('categories')
        .whereNull('parent_id')
        .whereNull('deleted_at')
        .select('id', 'name', 'slug', 'is_active');
      console.log(`   - Catégories principales:`);
      rootCategories.forEach(cat => {
        console.log(`     • ${cat.name} (${cat.slug}) - ${cat.is_active ? '✅ Active' : '❌ Inactive'}`);
      });
    }

    // Vérifier les boutiques
    const stores = await knex('stores').whereNull('deleted_at');
    console.log(`\n🏪 Boutiques: ${stores.length} trouvée(s)`);
    if (stores.length > 0) {
      stores.forEach(store => {
        console.log(`   - ${store.name} (${store.slug})`);
      });
    }

    // Vérifier les produits
    const products = await knex('products').whereNull('deleted_at');
    console.log(`\n🛍️  Produits: ${products.length} trouvé(s)`);
    let activeProductsCount = 0;
    if (products.length > 0) {
      const activeProducts = await knex('products')
        .where('status', 'active')
        .whereNull('deleted_at')
        .count('* as count')
        .first();
      activeProductsCount = parseInt(activeProducts.count);
      console.log(`   - Actifs: ${activeProductsCount}`);
      
      const featuredProducts = await knex('products')
        .where('featured', true)
        .where('status', 'active')
        .whereNull('deleted_at')
        .count('* as count')
        .first();
      console.log(`   - En vedette: ${featuredProducts.count}`);

      const productsWithDiscount = await knex('products')
        .whereRaw('compare_at_price > price')
        .where('status', 'active')
        .whereNull('deleted_at')
        .count('* as count')
        .first();
      console.log(`   - En promotion: ${productsWithDiscount.count}`);

      // Produits par catégorie
      const productsByCategory = await knex('products')
        .join('categories', 'products.category_id', 'categories.id')
        .where('products.status', 'active')
        .whereNull('products.deleted_at')
        .whereNull('categories.deleted_at')
        .groupBy('categories.name', 'categories.slug')
        .select('categories.name', 'categories.slug', knex.raw('count(*) as count'))
        .orderBy('count', 'desc')
        .limit(10);
      
      if (productsByCategory.length > 0) {
        console.log(`\n   📊 Top 10 catégories avec produits:`);
        productsByCategory.forEach(item => {
          console.log(`     • ${item.name} (${item.slug}): ${item.count} produit(s)`);
        });
      }
    }

    // Vérifier les commandes
    const orders = await knex('orders').whereNull('deleted_at');
    console.log(`\n📦 Commandes: ${orders.length} trouvée(s)`);
    if (orders.length > 0) {
      const ordersByStatus = await knex('orders')
        .whereNull('deleted_at')
        .groupBy('status')
        .select('status', knex.raw('count(*) as count'));
      ordersByStatus.forEach(stat => {
        console.log(`   - ${stat.status}: ${stat.count}`);
      });
    }

    // Vérifier les avis
    const reviews = await knex('product_reviews').whereNull('deleted_at');
    console.log(`\n⭐ Avis produits: ${reviews.length} trouvé(s)`);
    if (reviews.length > 0) {
      const publishedReviews = await knex('product_reviews')
        .where('published', true)
        .whereNull('deleted_at')
        .count('* as count')
        .first();
      console.log(`   - Publiés: ${publishedReviews.count}`);
    }

    // Vérifier les paniers
    const carts = await knex('cart_items').whereNull('deleted_at');
    console.log(`\n🛒 Articles dans les paniers: ${carts.length} trouvé(s)`);

    // Vérifier les wishlists
    const wishlists = await knex('wishlist_items').whereNull('deleted_at');
    console.log(`\n❤️  Articles dans les wishlists: ${wishlists.length} trouvé(s)`);

    // Résumé
    console.log(`\n${'='.repeat(60)}`);
    console.log('📋 RÉSUMÉ');
    console.log(`${'='.repeat(60)}`);
    console.log(`✅ Utilisateurs: ${users.length}`);
    console.log(`✅ Catégories: ${categories.length}`);
    console.log(`✅ Boutiques: ${stores.length}`);
    console.log(`✅ Produits: ${products.length} (${activeProductsCount} actifs)`);
    console.log(`✅ Commandes: ${orders.length}`);
    console.log(`✅ Avis: ${reviews.length}`);
    console.log(`✅ Paniers: ${carts.length} articles`);
    console.log(`✅ Wishlists: ${wishlists.length} articles`);

    if (products.length === 0) {
      console.log(`\n⚠️  ATTENTION: Aucun produit trouvé dans la base de données !`);
      console.log(`   Exécutez: npm run seed ou npx knex seed:run`);
    }

    if (categories.length === 0) {
      console.log(`\n⚠️  ATTENTION: Aucune catégorie trouvée dans la base de données !`);
      console.log(`   Exécutez: npm run seed ou npx knex seed:run`);
    }

  } catch (error) {
    console.error('❌ Erreur lors de la vérification:', error);
  } finally {
    await knex.destroy();
  }
}

// Exécuter la vérification
checkDatabaseData();

