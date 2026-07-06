// Script pour corriger les dates last_message_at des conversations
const db = require('./src/config/database');

async function fixConversationDates() {
  console.log('🔄 Correction des dates de conversations...');

  try {
    // Récupérer toutes les conversations
    const conversations = await db('conversations').select('id');

    console.log(`📊 ${conversations.length} conversations trouvées`);

    for (const conv of conversations) {
      // Trouver le dernier message de cette conversation
      const lastMessage = await db('messages')
        .where({ conversation_id: conv.id })
        .orderBy('created_at', 'desc')
        .first();

      if (lastMessage) {
        // Mettre à jour la conversation avec la date du dernier message
        await db('conversations')
          .where({ id: conv.id })
          .update({
            last_message_at: lastMessage.created_at,
            last_message_preview: lastMessage.content.substring(0, 100)
          });

        console.log(`✅ Conversation ${conv.id}: ${lastMessage.created_at}`);
      } else {
        // Pas de messages, utiliser la date de création
        const conversation = await db('conversations')
          .where({ id: conv.id })
          .first();

        await db('conversations')
          .where({ id: conv.id })
          .update({
            last_message_at: conversation.created_at,
            last_message_preview: null
          });

        console.log(`⚠️ Conversation ${conv.id}: aucun message, utilisation de created_at`);
      }
    }

    console.log('✅ Correction terminée avec succès !');
  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    await db.destroy();
  }
}

fixConversationDates();
