/**
 * Script pour activer toutes les catégories
 * Usage: node activate-all-categories.js
 */

const db = require('./src/config/database');
const { cache, CACHE_KEYS } = require('./src/config/redis');

async function activateAllCategories() {
  try {
    console.log('🔄 Activation de toutes les catégories...\n');
    
    // Activer toutes les catégories non supprimées
    const updated = await db('categories')
      .whereNull('deleted_at')
      .where('is_active', false)
      .update({
        is_active: true,
        updated_at: db.fn.now()
      });
    
    console.log(`✅ ${updated} catégorie(s) activée(s).\n`);
    
    // Vider le cache des catégories
    console.log('🧹 Nettoyage du cache des catégories...');
    const deleted = await cache.delPattern(`${CACHE_KEYS.CATEGORIES}*`);
    console.log(`✅ Cache vidé. ${deleted} clé(s) supprimée(s).\n`);
    
    // Vérifier le résultat
    const activeCount = await db('categories')
      .whereNull('deleted_at')
      .where('is_active', true)
      .count('* as total')
      .first();
    
    console.log(`📊 Total catégories actives maintenant: ${activeCount.total}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur lors de l\'activation:', error);
    process.exit(1);
  }
}

activateAllCategories();


