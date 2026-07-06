const knex = require('knex')(require('./knexfile').development);

async function testVendorMessages() {
  try {
    console.log('🔍 Test du système de messagerie vendeur\n');

    // Trouver un vendeur avec une boutique
    const vendor = await knex('users')
      .join('stores', 'users.id', 'stores.owner_id')
      .where('users.role', 'vendor')
      .whereNull('stores.deleted_at')
      .select('users.id as vendor_id', 'users.first_name', 'users.last_name', 'stores.name as store_name')
      .first();

    if (!vendor) {
      console.log('❌ Aucun vendeur trouvé');
      process.exit(0);
    }

    console.log('👤 Vendeur:', {
      name: `${vendor.first_name} ${vendor.last_name}`,
      store: vendor.store_name,
      id: vendor.vendor_id
    });

    // Vérifier les conversations du vendeur
    const conversations = await knex('conversations as c')
      .where('c.vendor_id', vendor.vendor_id)
      .leftJoin('messages as m', function() {
        this.on('c.id', '=', 'm.conversation_id')
            .andOn('m.created_at', '=', knex.raw('(SELECT MAX(created_at) FROM messages WHERE conversation_id = c.id)'));
      })
      .leftJoin('users as u', 'c.customer_id', 'u.id')
      .select(
        'c.id',
        'c.customer_id',
        'c.product_id',
        'c.status',
        'c.created_at',
        'u.first_name',
        'u.last_name',
        'u.email',
        'm.content as last_message',
        'm.created_at as last_message_at',
        'm.sender_type as last_sender_type'
      )
      .orderBy('m.created_at', 'desc')
      .limit(10);

    console.log('\n📬 Conversations trouvées:', conversations.length);

    if (conversations.length > 0) {
      console.log('\n✅ Exemples de conversations:');
      conversations.forEach((conv, idx) => {
        console.log(`\n${idx + 1}. ${conv.first_name} ${conv.last_name}`);
        console.log(`   Email: ${conv.email}`);
        console.log(`   Statut: ${conv.status}`);
        console.log(`   Dernier message: ${conv.last_message?.substring(0, 50)}...`);
        console.log(`   Date: ${conv.last_message_at}`);
      });
    } else {
      console.log('\n⚠️  Aucune conversation trouvée');
      console.log('\n💡 Créons une conversation de test...');

      // Trouver un client
      const customer = await knex('users')
        .where('role', 'customer')
        .first();

      if (!customer) {
        console.log('❌ Aucun client trouvé');
        process.exit(0);
      }

      // Créer une conversation
      const [conversation] = await knex('conversations')
        .insert({
          customer_id: customer.id,
          vendor_id: vendor.vendor_id,
          status: 'active',
          last_message_at: knex.fn.now(),
          last_message_preview: 'Bonjour, j\'ai une question sur vos produits'
        })
        .returning('*');

      // Créer un message
      await knex('messages').insert({
        conversation_id: conversation.id,
        sender_id: customer.id,
        sender_type: 'customer',
        content: 'Bonjour, j\'ai une question sur vos produits',
        is_read: false
      });

      console.log('\n✅ Conversation de test créée !');
      console.log('   ID:', conversation.id);
    }

    console.log('\n✅ Test terminé\n');

  } catch (error) {
    console.error('❌ Erreur:', error.message);
  } finally {
    await knex.destroy();
  }
}

testVendorMessages();
