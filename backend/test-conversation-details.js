const knex = require('knex');
const knexConfig = require('./knexfile');

const db = knex(knexConfig.development);

async function testConversationDetails() {
  try {
    console.log('🔍 Test des détails de conversation...\n');

    // Trouver une conversation récente
    const conversation = await db('conversations')
      .orderBy('created_at', 'desc')
      .first();

    if (!conversation) {
      console.log('❌ Aucune conversation trouvée');
      await db.destroy();
      return;
    }

    console.log('📋 Conversation trouvée:');
    console.log(`   - ID: ${conversation.id}`);
    console.log(`   - Customer ID: ${conversation.customer_id}`);
    console.log(`   - Vendor ID: ${conversation.vendor_id}`);
    console.log(`   - Product ID: ${conversation.product_id}`);
    console.log(`   - Status: ${conversation.status}\n`);

    // Récupérer les détails complets comme le fait l'API
    const fullDetails = await db('conversations as c')
      .select([
        'c.*',
        'v.first_name as vendor_first_name',
        'v.last_name as vendor_last_name',
        'v.avatar_url as vendor_avatar',
        'v.email as vendor_email',
        'cust.first_name as customer_first_name',
        'cust.last_name as customer_last_name',
        'cust.avatar_url as customer_avatar',
        'p.name as product_name',
        'p.images as product_images',
        'p.slug as product_slug'
      ])
      .leftJoin('users as v', 'c.vendor_id', 'v.id')
      .leftJoin('users as cust', 'c.customer_id', 'cust.id')
      .leftJoin('products as p', 'c.product_id', 'p.id')
      .where('c.id', conversation.id)
      .first();

    console.log('📦 Détails complets:');
    console.log(JSON.stringify(fullDetails, null, 2));
    console.log('\n');

    // Récupérer les messages
    const messages = await db('messages as m')
      .select([
        'm.*',
        'u.first_name',
        'u.last_name',
        'u.avatar_url'
      ])
      .leftJoin('users as u', 'm.sender_id', 'u.id')
      .where('m.conversation_id', conversation.id)
      .orderBy('m.created_at', 'asc');

    console.log(`💬 Messages (${messages.length}):`)
    messages.forEach((msg, index) => {
      console.log(`\n${index + 1}. ${msg.first_name} ${msg.last_name}:`);
      console.log(`   - Content: ${msg.content}`);
      console.log(`   - Sender ID: ${msg.sender_id}`);
      console.log(`   - Type: ${msg.sender_type}`);
      console.log(`   - Created: ${msg.created_at}`);
    });

  } catch (error) {
    console.error('❌ Erreur:', error.message);
    console.error(error);
  } finally {
    await db.destroy();
  }
}

testConversationDetails();
