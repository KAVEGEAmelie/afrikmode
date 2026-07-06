const db = require('./src/config/database');

async function listCategories() {
  try {
    console.log('📂 Liste de toutes les catégories dans la base de données\n');
    console.log('='.repeat(80));
    
    const categories = await db('categories')
      .select('*')
      .orderBy('name', 'asc');
    
    console.log(`\n✅ Total: ${categories.length} catégories trouvées\n`);
    
    categories.forEach((cat, index) => {
      console.log(`${index + 1}. ${cat.name}`);
      console.log(`   ID: ${cat.id}`);
      console.log(`   Slug: ${cat.slug || 'N/A'}`);
      console.log(`   Description: ${cat.description || 'N/A'}`);
      console.log(`   Parent ID: ${cat.parent_id || 'Aucun (catégorie racine)'}`);
      console.log(`   Niveau: ${cat.level || 0}`);
      console.log(`   Statut: ${cat.status || 'N/A'}`);
      console.log(`   Icône: ${cat.icon || 'N/A'}`);
      console.log(`   Image: ${cat.image || 'N/A'}`);
      console.log(`   Ordre: ${cat.display_order || 0}`);
      console.log(`   Créée le: ${cat.created_at}`);
      console.log('   ' + '-'.repeat(75));
    });
    
    // Grouper par parent
    console.log('\n📊 Structure hiérarchique:\n');
    console.log('='.repeat(80));
    
    const rootCategories = categories.filter(c => !c.parent_id);
    console.log(`\n🌳 Catégories racines: ${rootCategories.length}\n`);
    
    rootCategories.forEach(root => {
      console.log(`├── ${root.name} (${root.slug || 'no-slug'})`);
      const children = categories.filter(c => c.parent_id === root.id);
      children.forEach((child, idx) => {
        const isLast = idx === children.length - 1;
        console.log(`${isLast ? '└' : '├'}   ├── ${child.name} (${child.slug || 'no-slug'})`);
      });
    });
    
    // Statistiques
    console.log('\n📈 Statistiques:\n');
    console.log('='.repeat(80));
    console.log(`Total catégories: ${categories.length}`);
    console.log(`Catégories actives: ${categories.filter(c => c.status === 'active').length}`);
    console.log(`Catégories inactives: ${categories.filter(c => c.status === 'inactive').length}`);
    console.log(`Catégories racines: ${rootCategories.length}`);
    console.log(`Sous-catégories: ${categories.length - rootCategories.length}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur:', error.message);
    console.error(error);
    process.exit(1);
  }
}

listCategories();
