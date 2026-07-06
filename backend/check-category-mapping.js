const db = require('./src/config/database');

async function checkCategoryMapping() {
  try {
    console.log('🔍 Vérification de la correspondance catégories DB ↔ Pages Frontend\n');
    console.log('='.repeat(80));
    
    // Pages disponibles dans le frontend (navbar)
    const frontendPages = [
      { name: 'Tissus & Textiles', route: '/tissus-textiles', component: 'TissusTextilesComponent' },
      { name: 'Femmes', route: '/femmes', component: 'FemmesComponent' },
      { name: 'Hommes', route: '/hommes', component: 'HommesComponent' },
      { name: 'Enfants', route: '/enfants', component: 'EnfantsComponent' },
      { name: 'Accessoires', route: '/accessoires', component: 'AccessoiresComponent' },
      { name: 'Promotions', route: '/promotions', component: 'PromotionsComponent' }
    ];
    
    console.log('\n📄 Pages disponibles dans le frontend:\n');
    frontendPages.forEach((page, i) => {
      console.log(`${i + 1}. ${page.name.padEnd(20)} → ${page.route.padEnd(20)} (${page.component})`);
    });
    
    // Catégories racines dans la DB
    const rootCategories = await db('categories')
      .whereNull('parent_id')
      .select('id', 'name', 'slug')
      .orderBy('name', 'asc');
    
    console.log('\n\n📂 Catégories racines dans la base de données:\n');
    rootCategories.forEach((cat, i) => {
      console.log(`${i + 1}. ${cat.name.padEnd(25)} (slug: ${cat.slug})`);
    });
    
    // Mapping dans home.component.ts
    const slugMapping = {
      'Vêtements Femmes': 'femmes',
      'Vêtements Hommes': 'hommes',
      'Enfants': 'enfants',
      'Accessoires': 'accessoires',
      'Tissus & Textiles': 'tissus-textiles',
      'Tissus et Textiles': 'tissus-textiles',
      'Bijoux': 'accessoires' // Bijoux redirige vers accessoires
    };
    
    console.log('\n\n🔗 Mapping défini dans home.component.ts:\n');
    Object.entries(slugMapping).forEach(([dbName, route]) => {
      console.log(`   ${dbName.padEnd(25)} → /${route}`);
    });
    
    // Vérification de la correspondance
    console.log('\n\n✅ Vérification de la correspondance:\n');
    console.log('='.repeat(80));
    
    const results = [];
    
    rootCategories.forEach(cat => {
      const mappedRoute = slugMapping[cat.name];
      const frontendPage = frontendPages.find(p => p.route === `/${mappedRoute}`);
      
      const status = frontendPage ? '✅ CONNECTÉ' : '❌ NON CONNECTÉ';
      const route = mappedRoute ? `/${mappedRoute}` : '⚠️ Pas de mapping';
      const component = frontendPage ? frontendPage.component : '-';
      
      results.push({
        category: cat.name,
        status,
        route,
        component
      });
      
      console.log(`${status}  ${cat.name.padEnd(25)} → ${route.padEnd(22)} ${component}`);
    });
    
    // Résumé
    console.log('\n\n📊 Résumé:\n');
    console.log('='.repeat(80));
    
    const connected = results.filter(r => r.status.includes('✅')).length;
    const notConnected = results.filter(r => r.status.includes('❌')).length;
    
    console.log(`Total catégories racines: ${rootCategories.length}`);
    console.log(`Connectées aux pages: ${connected}`);
    console.log(`Non connectées: ${notConnected}`);
    
    // Recommandations
    if (notConnected > 0) {
      console.log('\n\n⚠️ Recommandations:\n');
      console.log('='.repeat(80));
      
      results.filter(r => r.status.includes('❌')).forEach(r => {
        console.log(`\n❌ ${r.category}`);
        console.log(`   → Ajouter le mapping dans home.component.ts:`);
        console.log(`      '${r.category}': 'nom-de-la-route',`);
        console.log(`   → Ou créer une nouvelle page/composant pour cette catégorie`);
      });
    }
    
    // Vérifier les produits par catégorie
    console.log('\n\n📦 Nombre de produits par catégorie racine:\n');
    console.log('='.repeat(80));
    
    for (const cat of rootCategories) {
      const count = await db('products')
        .where('category_id', cat.id)
        .count('* as count')
        .first();
      
      console.log(`${cat.name.padEnd(25)} : ${count.count} produit(s)`);
    }
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur:', error.message);
    console.error(error);
    process.exit(1);
  }
}

checkCategoryMapping();
