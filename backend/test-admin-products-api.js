require('dotenv').config({path: './config.env'});
const knex = require('knex')(require('./knexfile.js').development);

async function testAdminProductsAPI() {
  try {
    console.log('🧪 Test de l\'API admin des produits\n');
    
    // Test 1: Récupérer tous les produits
    console.log('📦 Récupération des produits...');
    const products = await knex('products')
      .select([
        'products.id',
        'products.name',
        'products.description',
        'products.price',
        'products.stock_quantity as stock',
        'products.status',
        'products.primary_image',
        'products.images',
        'products.views',
        'products.created_at',
        'categories.name as category_name',
        'stores.name as store_name'
      ])
      .leftJoin('categories', 'products.category_id', 'categories.id')
      .leftJoin('stores', 'products.store_id', 'stores.id')
      .whereNull('products.deleted_at')
      .limit(5);
    
    console.log(`✅ ${products.length} produits trouvés\n`);
    
    if (products.length > 0) {
      const product = products[0];
      console.log('📋 Exemple de produit:');
      console.log(`   ID: ${product.id}`);
      console.log(`   Nom: ${product.name}`);
      console.log(`   Prix: ${product.price} FCFA`);
      console.log(`   Stock: ${product.stock}`);
      console.log(`   Statut: ${product.status}`);
      console.log(`   Catégorie: ${product.category_name || 'N/A'}`);
      console.log(`   Boutique: ${product.store_name || 'N/A'}`);
      console.log(`   Image principale: ${product.primary_image || 'N/A'}`);
      console.log(`   Images: ${product.images || 'N/A'}`);
      console.log(`   Vues: ${product.views || 0}`);
      
      // Vérifier le format des images
      if (product.images) {
        console.log('\n🖼️  Analyse des images:');
        console.log(`   Type: ${typeof product.images}`);
        console.log(`   Valeur brute: ${product.images}`);
        
        try {
          const parsedImages = JSON.parse(product.images);
          console.log(`   ✅ Parsé avec succès: ${Array.isArray(parsedImages) ? parsedImages.length : 0} image(s)`);
          if (Array.isArray(parsedImages)) {
            parsedImages.forEach((img, i) => {
              console.log(`      ${i + 1}. ${img}`);
            });
          }
        } catch (e) {
          console.log(`   ⚠️  Erreur de parsing: ${e.message}`);
        }
      }
    }
    
    // Test 2: Statistiques
    console.log('\n📊 Statistiques des produits:');
    const stats = await knex('products')
      .select([
        knex.raw('COUNT(*) as total'),
        knex.raw(`COUNT(CASE WHEN status = 'active' THEN 1 END) as active`),
        knex.raw(`COUNT(CASE WHEN status = 'out_of_stock' THEN 1 END) as out_of_stock`),
        knex.raw(`COUNT(CASE WHEN status = 'draft' THEN 1 END) as draft`),
        knex.raw('SUM(views) as total_views')
      ])
      .whereNull('deleted_at')
      .first();
    
    console.log(`   Total: ${stats.total}`);
    console.log(`   Actifs: ${stats.active}`);
    console.log(`   Rupture de stock: ${stats.out_of_stock}`);
    console.log(`   Brouillons: ${stats.draft}`);
    console.log(`   Vues totales: ${stats.total_views || 0}`);
    
    // Test 3: Vérifier les boutiques actives
    console.log('\n🏪 Vérification des boutiques actives:');
    const stores = await knex('stores')
      .select('id', 'name', 'status')
      .where('status', 'active')
      .whereNull('deleted_at')
      .limit(3);
    
    console.log(`   ${stores.length} boutique(s) active(s) trouvée(s)`);
    stores.forEach(store => {
      console.log(`   - ${store.name} (ID: ${store.id})`);
    });
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

testAdminProductsAPI();
