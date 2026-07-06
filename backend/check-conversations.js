// Check conversations in database
const db = require('./src/config/database');

async function checkConversations() {
  try {
    console.log('🔍 Vérification des conversations...\n');

    // Compter les conversations
    const countResult = await db('conversations').count('* as count').first();
    console.log(`📊 Total conversations: ${countResult.count}`);

    if (countResult.count > 0) {
      // Afficher quelques conversations
      const conversations = await db('conversations')
        .select('*')
        .orderBy('created_at', 'desc')
        .limit(5);
      
      console.log('\n📋 Dernières conversations:');
      conversations.forEach(conv => {
        console.log(`\n  ID: ${conv.id}`);
        console.log(`  Customer: ${conv.customer_id}`);
        console.log(`  Vendor: ${conv.vendor_id}`);
        console.log(`  Product: ${conv.product_id || 'N/A'}`);
        console.log(`  Status: ${conv.status}`);
        console.log(`  Subject: ${conv.subject || 'N/A'}`);
        console.log(`  Created: ${conv.created_at}`);
      });
    }

    // Vérifier les utilisateurs
    const usersCount = await db('users').count('* as count').first();
    console.log(`\n👥 Total utilisateurs: ${usersCount.count}`);

    // Vérifier les produits
    const productsCount = await db('products').count('* as count').first();
    console.log(`📦 Total produits: ${productsCount.count}`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur:', error.message);
    process.exit(1);
  }
}

checkConversations();
