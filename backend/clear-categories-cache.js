/**
 * Script pour vider le cache des catégories
 * Usage: node clear-categories-cache.js
 */

const { cache, CACHE_KEYS } = require('./src/config/redis');

async function clearCategoriesCache() {
  try {
    console.log('🧹 Nettoyage du cache des catégories...');
    
    // Supprimer toutes les clés de cache des catégories
    const deleted = await cache.delPattern(`${CACHE_KEYS.CATEGORIES}*`);
    
    console.log(`✅ Cache des catégories vidé. ${deleted} clé(s) supprimée(s).`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur lors du nettoyage du cache:', error);
    process.exit(1);
  }
}

clearCategoriesCache();


