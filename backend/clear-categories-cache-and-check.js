const NodeCache = require('node-cache');

// Créer une instance de cache identique à celle du backend
const memoryCache = new NodeCache({ stdTTL: 1800 });

console.log('🧹 Nettoyage du cache des catégories...\n');

// Obtenir toutes les clés du cache
const keys = memoryCache.keys();
console.log(`📊 Nombre total de clés dans le cache: ${keys.length}`);

// Filtrer les clés liées aux catégories
const categoryKeys = keys.filter(key => key.includes('categories') || key.includes('category'));
console.log(`📦 Clés de catégories trouvées: ${categoryKeys.length}`);

if (categoryKeys.length > 0) {
  console.log('🗑️ Clés à supprimer:');
  categoryKeys.forEach(key => {
    console.log(`   - ${key}`);
    memoryCache.del(key);
  });
  console.log('\n✅ Cache des catégories nettoyé !');
} else {
  console.log('ℹ️ Aucune clé de catégorie trouvée dans le cache');
}

console.log('\n💡 Note: Le cache est en mémoire, donc si le serveur est en cours d\'exécution,');
console.log('   vous devez redémarrer le serveur pour que les changements soient pris en compte.');
console.log('\n💡 Vous pouvez aussi appeler l\'endpoint API /api/cache/clear si disponible.');
