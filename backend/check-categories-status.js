/**
 * Script pour vérifier l'état des catégories dans la base de données
 * Usage: node check-categories-status.js
 */

const db = require('./src/config/database');

async function checkCategoriesStatus() {
  try {
    console.log('📋 Vérification de l\'état des catégories...\n');
    
    // Compter toutes les catégories
    const total = await db('categories')
      .whereNull('deleted_at')
      .count('* as total')
      .first();
    
    console.log(`📊 Total catégories (non supprimées): ${total.total}`);
    
    // Compter les catégories actives
    const active = await db('categories')
      .whereNull('deleted_at')
      .where('is_active', true)
      .count('* as total')
      .first();
    
    console.log(`✅ Catégories actives: ${active.total}`);
    
    // Compter les catégories inactives
    const inactive = await db('categories')
      .whereNull('deleted_at')
      .where('is_active', false)
      .count('* as total')
      .first();
    
    console.log(`❌ Catégories inactives: ${inactive.total}\n`);
    
    // Afficher quelques exemples de catégories
    const sampleCategories = await db('categories')
      .whereNull('deleted_at')
      .select('id', 'name', 'slug', 'is_active', 'parent_id', 'level')
      .orderBy('created_at', 'desc')
      .limit(10);
    
    console.log('📋 Exemples de catégories (10 dernières):');
    sampleCategories.forEach(cat => {
      console.log(`  - ${cat.name} (${cat.slug}) - Active: ${cat.is_active} - Level: ${cat.level}`);
    });
    
    // Si toutes les catégories sont inactives, proposer de les activer
    if (active.total === 0 && total.total > 0) {
      console.log('\n⚠️  ATTENTION: Toutes les catégories sont inactives!');
      console.log('💡 Pour activer toutes les catégories, exécutez:');
      console.log('   node activate-all-categories.js');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur lors de la vérification:', error);
    process.exit(1);
  }
}

checkCategoriesStatus();


