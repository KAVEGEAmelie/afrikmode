const knex = require('knex');
const knexConfig = require('./knexfile');

const db = knex(knexConfig.development);

async function reactivateConversation() {
  try {
    console.log('🔄 Réactivation de la conversation...\n');

    // Trouver la conversation archivée
    const conversation = await db('conversations')
      .where('status', 'archived')
      .orderBy('created_at', 'desc')
      .first();

    if (!conversation) {
      console.log('❌ Aucune conversation archivée trouvée');
      await db.destroy();
      return;
    }

    console.log(`📋 Conversation trouvée: ${conversation.id}`);
    console.log(`   - Status actuel: ${conversation.status}\n`);

    // Réactiver la conversation
    await db('conversations')
      .where('id', conversation.id)
      .update({
        status: 'active',
        updated_at: db.fn.now()
      });

    console.log('✅ Conversation réactivée avec succès!');
    console.log(`   - Nouveau status: active\n`);

    // Vérifier
    const updated = await db('conversations')
      .where('id', conversation.id)
      .first();

    console.log('✅ Vérification:');
    console.log(`   - ID: ${updated.id}`);
    console.log(`   - Status: ${updated.status}`);

  } catch (error) {
    console.error('❌ Erreur:', error.message);
  } finally {
    await db.destroy();
  }
}

reactivateConversation();
