// Test conversations API endpoint
const db = require('./src/config/database');

async function testAPI() {
  try {
    console.log('🧪 Test de l\'API conversations...\n');

    const userId = '92841efd-2ba5-4b7c-94c2-ba8f9c680f91'; // L'utilisateur de la première conversation
    console.log(`👤 Test pour user: ${userId}\n`);

    // Simuler la requête API
    const conversations = await db('conversations as c')
      .select([
        'c.*',
        'v.first_name as vendor_first_name',
        'v.last_name as vendor_last_name',
        'v.avatar_url as vendor_avatar',
        'v.email as vendor_email',
        'cust.first_name as customer_first_name',
        'cust.last_name as customer_last_name',
        'cust.avatar_url as customer_avatar',
        'cust.email as customer_email',
        'p.name as product_name',
        'p.images as product_images',
        'p.slug as product_slug'
      ])
      .leftJoin('users as v', 'c.vendor_id', 'v.id')
      .leftJoin('users as cust', 'c.customer_id', 'cust.id')
      .leftJoin('products as p', 'c.product_id', 'p.id')
      .where(function() {
        this.where('c.customer_id', userId)
          .orWhere('c.vendor_id', userId);
      })
      .orderByRaw('c.last_message_at DESC NULLS LAST, c.created_at DESC');

    console.log(`✅ Trouvé ${conversations.length} conversation(s)\n`);

    conversations.forEach((conv, index) => {
      console.log(`📌 Conversation ${index + 1}:`);
      console.log(`   ID: ${conv.id}`);
      console.log(`   Customer: ${conv.customer_first_name} ${conv.customer_last_name}`);
      console.log(`   Vendor: ${conv.vendor_first_name} ${conv.vendor_last_name}`);
      console.log(`   Product: ${conv.product_name || 'N/A'}`);
      console.log(`   Status: ${conv.status}`);
      console.log(`   Last message: ${conv.last_message_preview || 'N/A'}`);
      console.log(`   Customer unread: ${conv.customer_unread_count}`);
      console.log(`   Vendor unread: ${conv.vendor_unread_count}`);
      console.log('');
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur:', error.message);
    console.error(error);
    process.exit(1);
  }
}

testAPI();
