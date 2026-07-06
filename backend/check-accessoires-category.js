const db = require('./src/config/database');

async function checkAccessoiresCategory() {
  try {
    console.log('🔍 Analyse de la catégorie Accessoires\n');
    console.log('='.repeat(80));
    
    // Récupérer la catégorie Accessoires
    const accessoiresCategory = await db('categories')
      .where('slug', 'accessoires')
      .orWhere('name', 'like', '%Accessoire%')
      .first();
    
    if (!accessoiresCategory) {
      console.log('❌ Catégorie Accessoires non trouvée!');
      process.exit(1);
    }
    
    console.log('\n📂 Catégorie Accessoires:\n');
    console.log(`   ID: ${accessoiresCategory.id}`);
    console.log(`   Nom: ${accessoiresCategory.name}`);
    console.log(`   Slug: ${accessoiresCategory.slug}`);
    console.log(`   Description: ${accessoiresCategory.description}`);
    console.log(`   Parent ID: ${accessoiresCategory.parent_id || 'Aucun (catégorie racine)'}`);
    console.log(`   Niveau: ${accessoiresCategory.level}`);
    
    // Récupérer les sous-catégories
    const subCategories = await db('categories')
      .where('parent_id', accessoiresCategory.id)
      .select('*')
      .orderBy('name', 'asc');
    
    console.log(`\n\n📋 Sous-catégories d'Accessoires (${subCategories.length}):\n`);
    
    if (subCategories.length === 0) {
      console.log('   ⚠️ Aucune sous-catégorie trouvée');
    } else {
      subCategories.forEach((sub, i) => {
        console.log(`${i + 1}. ${sub.name}`);
        console.log(`   ID: ${sub.id}`);
        console.log(`   Slug: ${sub.slug}`);
        console.log(`   Description: ${sub.description || 'N/A'}`);
        console.log('   ' + '-'.repeat(75));
      });
    }
    
    // Compter les produits directement dans Accessoires
    const directProducts = await db('products')
      .where('category_id', accessoiresCategory.id)
      .select('id', 'name', 'sku', 'price', 'status');
    
    console.log(`\n\n📦 Produits directement dans Accessoires: ${directProducts.length}\n`);
    
    if (directProducts.length > 0) {
      directProducts.forEach((prod, i) => {
        console.log(`${i + 1}. ${prod.name}`);
        console.log(`   SKU: ${prod.sku}`);
        console.log(`   Prix: ${prod.price} FCFA`);
        console.log(`   Statut: ${prod.status}`);
        console.log('');
      });
    }
    
    // Compter les produits dans les sous-catégories
    if (subCategories.length > 0) {
      console.log('\n📊 Produits par sous-catégorie:\n');
      console.log('='.repeat(80));
      
      for (const sub of subCategories) {
        const products = await db('products')
          .where('category_id', sub.id)
          .select('id', 'name', 'sku', 'price', 'status');
        
        console.log(`\n${sub.name}: ${products.length} produit(s)`);
        
        if (products.length > 0) {
          products.forEach((prod, i) => {
            console.log(`   ${i + 1}. ${prod.name} - ${prod.price} FCFA (${prod.status})`);
          });
        }
      }
    }
    
    // Total des produits (catégorie + sous-catégories)
    const allSubIds = subCategories.map(s => s.id);
    const totalProducts = await db('products')
      .where(function() {
        this.where('category_id', accessoiresCategory.id)
            .orWhereIn('category_id', allSubIds);
      })
      .count('* as count')
      .first();
    
    console.log('\n\n📈 Résumé:\n');
    console.log('='.repeat(80));
    console.log(`Catégorie: ${accessoiresCategory.name}`);
    console.log(`Sous-catégories: ${subCategories.length}`);
    console.log(`Produits directs: ${directProducts.length}`);
    console.log(`Total produits (avec sous-catégories): ${totalProducts.count}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur:', error.message);
    console.error(error);
    process.exit(1);
  }
}

checkAccessoiresCategory();
