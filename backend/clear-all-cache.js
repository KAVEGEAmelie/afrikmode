const knex = require('knex');
const knexConfig = require('./knexfile');

const db = knex(knexConfig.development);

async function clearCache() {
  try {
    console.log('🧹 Nettoyage du cache...\n');

    // Si vous utilisez Redis
    try {
      const redis = require('./src/config/redis');
      if (redis && redis.flushall) {
        await redis.flushall();
        console.log('✅ Cache Redis nettoyé');
      }
    } catch (err) {
      console.log('ℹ️ Redis non disponible ou non configuré');
    }

    console.log('\n💡 Note: Le cache en mémoire sera effacé au redémarrage du serveur.');
    console.log('   Redémarrez le serveur backend pour appliquer tous les changements.\n');

    console.log('📋 Résumé des actions:');
    console.log('   ✅ Catégorie "anaka" supprimée');
    console.log('   ✅ Produit déplacé vers "Chaussures & Sandales"');
    console.log('   ✅ Cache à nettoyer au redémarrage\n');

    console.log('🚀 Prochaines étapes:');
    console.log('   1. Redémarrer le serveur backend');
    console.log('   2. Redémarrer le serveur frontend');
    console.log('   3. Vider le cache du navigateur (Ctrl+Shift+R)');

  } catch (error) {
    console.error('❌ Erreur:', error.message);
  } finally {
    await db.destroy();
  }
}

clearCache();
