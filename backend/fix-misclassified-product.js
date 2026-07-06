const db = require('./src/config/database');

async function fixMisclassifiedProduct() {
  try {
    console.log('🔧 Correction du produit mal classé\n');
    console.log('='.repeat(80));
    
    // 1. Trouver la catégorie "Robes" sous "Vêtements Femmes"
    const robesCategory = await db('categories')
      .where('slug', 'robes')
      .orWhere('name', 'like', '%Robe%')
      .first();
    
    if (!robesCategory) {
      console.log('❌ Catégorie Robes non trouvée!');
      process.exit(1);
    }
    
    console.log(`✅ Catégorie cible trouvée: ${robesCategory.name} (${robesCategory.id})\n`);
    
    // 2. Trouver le produit "Robe Ankara" mal classé
    const product = await db('products')
      .where('name', 'like', '%Robe Ankara%')
      .first();
    
    if (!product) {
      console.log('❌ Produit "Robe Ankara" non trouvé!');
      process.exit(1);
    }
    
    console.log('📦 Produit trouvé:');
    console.log(`   Nom: ${product.name}`);
    console.log(`   ID: ${product.id}`);
    console.log(`   Catégorie actuelle: ${product.category_id}`);
    
    // 3. Récupérer l'ancienne catégorie
    const oldCategory = await db('categories')
      .where('id', product.category_id)
      .first();
    
    console.log(`   → Actuellement dans: ${oldCategory?.name || 'Inconnue'}\n`);
    
    // 4. Mettre à jour la catégorie
    await db('products')
      .where('id', product.id)
      .update({
        category_id: robesCategory.id,
        updated_at: db.fn.now()
      });
    
    console.log('✅ Produit déplacé avec succès!\n');
    console.log(`   De: ${oldCategory?.name || 'Inconnue'}`);
    console.log(`   Vers: ${robesCategory.name}\n`);
    
    // 5. Vérifier la mise à jour
    const updatedProduct = await db('products')
      .where('id', product.id)
      .first();
    
    const newCategory = await db('categories')
      .where('id', updatedProduct.category_id)
      .first();
    
    console.log('✅ Vérification:');
    console.log(`   Produit: ${updatedProduct.name}`);
    console.log(`   Nouvelle catégorie: ${newCategory.name}`);
    console.log(`   Catégorie parent: ${newCategory.parent_id ? 'Vêtements Femmes' : 'Racine'}\n`);
    
    // 6. Afficher le résumé des catégories
    console.log('📊 Résumé après correction:\n');
    console.log('='.repeat(80));
    
    const chaussuresCount = await db('products')
      .where('category_id', oldCategory.id)
      .count('* as count')
      .first();
    
    const robesCount = await db('products')
      .where('category_id', robesCategory.id)
      .count('* as count')
      .first();
    
    console.log(`Chaussures & Sandales: ${chaussuresCount.count} produit(s)`);
    console.log(`Robes: ${robesCount.count} produit(s)`);
    
    console.log('\n✅ Correction terminée avec succès!');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur:', error.message);
    console.error(error);
    process.exit(1);
  }
}

fixMisclassifiedProduct();
