/**
 * Script de test pour vérifier la table conversations
 * Date: 4 Décembre 2025
 */

const db = require('./src/config/database');

async function testConversationsTable() {
  console.log('\n🔍 VÉRIFICATION TABLE CONVERSATIONS\n');

  try {
    // 1. Vérifier si la table existe
    console.log('1️⃣ Vérification existence table conversations...');
    const tableExists = await db.schema.hasTable('conversations');
    console.log(`   ✅ Table conversations existe: ${tableExists}`);

    if (!tableExists) {
      console.log('\n❌ ERREUR: La table conversations n\'existe pas!');
      console.log('   Exécutez: npm run migrate\n');
      process.exit(1);
    }

    // 2. Vérifier la structure de la table
    console.log('\n2️⃣ Vérification structure de la table...');
    const columns = await db('conversations').columnInfo();
    console.log('   Colonnes disponibles:');
    Object.keys(columns).forEach(col => {
      console.log(`   - ${col} (${columns[col].type})`);
    });

    // 3. Compter les conversations
    console.log('\n3️⃣ Comptage des conversations...');
    const [{ count }] = await db('conversations').count('* as count');
    console.log(`   📊 Nombre total de conversations: ${count}`);

    if (parseInt(count) === 0) {
      console.log('\n   ℹ️  Aucune conversation existante. Créons-en une de test...');
      
      // Récupérer un client et un vendeur
      const customer = await db('users').where('role', 'customer').first();
      const vendor = await db('users').where('role', 'vendor').first();

      if (!customer || !vendor) {
        console.log('   ⚠️  Impossible de créer une conversation test: pas d\'utilisateurs');
        console.log('      Il faut au moins 1 client et 1 vendeur dans la DB');
      } else {
        console.log(`   👤 Client trouvé: ${customer.email}`);
        console.log(`   🏪 Vendeur trouvé: ${vendor.email}`);

        // Créer une conversation test
        const [conversationId] = await db('conversations').insert({
          customer_id: customer.id,
          vendor_id: vendor.id,
          status: 'active',
          created_at: db.fn.now()
        }).returning('id');

        console.log(`   ✅ Conversation test créée: ${conversationId}`);

        // Créer un message test
        await db('messages').insert({
          conversation_id: conversationId,
          sender_id: customer.id,
          sender_type: 'customer',
          content: 'Message de test - Bonjour!',
          created_at: db.fn.now()
        });

        console.log('   ✅ Message test créé');
      }
    } else {
      console.log('\n4️⃣ Affichage des 5 dernières conversations...');
      const conversations = await db('conversations')
        .select([
          'conversations.*',
          'c.first_name as customer_name',
          'c.email as customer_email',
          'v.first_name as vendor_name',
          'v.email as vendor_email'
        ])
        .leftJoin('users as c', 'conversations.customer_id', 'c.id')
        .leftJoin('users as v', 'conversations.vendor_id', 'v.id')
        .orderBy('conversations.created_at', 'desc')
        .limit(5);

      conversations.forEach((conv, index) => {
        console.log(`\n   Conversation #${index + 1}:`);
        console.log(`   - ID: ${conv.id}`);
        console.log(`   - Client: ${conv.customer_name} (${conv.customer_email})`);
        console.log(`   - Vendeur: ${conv.vendor_name} (${conv.vendor_email})`);
        console.log(`   - Statut: ${conv.status}`);
        console.log(`   - Messages non lus (client): ${conv.customer_unread_count}`);
        console.log(`   - Messages non lus (vendeur): ${conv.vendor_unread_count}`);
        console.log(`   - Créée: ${conv.created_at}`);
      });

      // Vérifier la table messages
      console.log('\n5️⃣ Vérification table messages...');
      const [{ msgCount }] = await db('messages').count('* as msgCount');
      console.log(`   📊 Nombre total de messages: ${msgCount}`);

      if (parseInt(msgCount) > 0) {
        const recentMessages = await db('messages')
          .select('*')
          .orderBy('created_at', 'desc')
          .limit(5);

        console.log('\n   Derniers messages:');
        recentMessages.forEach((msg, index) => {
          console.log(`   ${index + 1}. [${msg.sender_type}] ${msg.content.substring(0, 50)}...`);
        });
      }
    }

    console.log('\n✅ VÉRIFICATION TERMINÉE AVEC SUCCÈS\n');

  } catch (error) {
    console.error('\n❌ ERREUR lors de la vérification:', error.message);
    console.error(error);
  } finally {
    await db.destroy();
    process.exit(0);
  }
}

// Exécuter le test
testConversationsTable();
