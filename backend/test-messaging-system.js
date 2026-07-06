/**
 * Script de test du système de messagerie client-vendeur
 * Teste la création de conversations et l'envoi de messages
 */

require('dotenv').config({ path: './config.env' });
const db = require('./src/config/database');

async function testMessagingSystem() {
  console.log('\n🧪 TEST DU SYSTÈME DE MESSAGERIE CLIENT-VENDEUR\n');
  console.log('='.repeat(60));

  try {
    // 1. Vérifier les tables nécessaires
    console.log('\n📋 Étape 1: Vérification des tables...');
    
    const tables = ['conversations', 'messages', 'users', 'stores', 'products'];
    for (const table of tables) {
      const exists = await db.schema.hasTable(table);
      console.log(`  ${exists ? '✅' : '❌'} Table ${table}: ${exists ? 'OK' : 'MANQUANTE'}`);
    }

    // 2. Créer des utilisateurs de test
    console.log('\n👥 Étape 2: Création des utilisateurs de test...');
    
    // Client
    const [clientExists] = await db('users').where({ email: 'client.test@afrikmode.com' }).select('id');
    let clientId;
    
    if (clientExists) {
      clientId = clientExists.id;
      console.log(`  ✅ Client existant trouvé: ${clientId}`);
    } else {
      const [client] = await db('users').insert({
        email: 'client.test@afrikmode.com',
        password_hash: '$2b$12$dummyhash',
        first_name: 'Client',
        last_name: 'Test',
        role: 'customer',
        status: 'active',
        email_verified: true
      }).returning('id');
      clientId = client.id || client;
      console.log(`  ✅ Client créé: ${clientId}`);
    }

    // Vendeur
    const [vendorExists] = await db('users').where({ email: 'vendeur.test@afrikmode.com' }).select('id');
    let vendorId;
    
    if (vendorExists) {
      vendorId = vendorExists.id;
      console.log(`  ✅ Vendeur existant trouvé: ${vendorId}`);
    } else {
      const [vendor] = await db('users').insert({
        email: 'vendeur.test@afrikmode.com',
        password_hash: '$2b$12$dummyhash',
        first_name: 'Vendeur',
        last_name: 'Test',
        role: 'vendor',
        status: 'active',
        email_verified: true
      }).returning('id');
      vendorId = vendor.id || vendor;
      console.log(`  ✅ Vendeur créé: ${vendorId}`);
    }

    // 3. Créer une boutique pour le vendeur
    console.log('\n🏪 Étape 3: Création de la boutique...');
    
    const [storeExists] = await db('stores').where({ owner_id: vendorId }).select('id');
    let storeId;
    
    if (storeExists) {
      storeId = storeExists.id;
      console.log(`  ✅ Boutique existante trouvée: ${storeId}`);
    } else {
      const [store] = await db('stores').insert({
        owner_id: vendorId,
        name: 'Boutique Test',
        slug: 'boutique-test-' + Date.now(),
        description: 'Boutique de test pour le système de messagerie',
        country: 'Togo',
        city: 'Lomé',
        address: '123 Rue Test',
        status: 'active'
      }).returning('id');
      storeId = store.id || store;
      console.log(`  ✅ Boutique créée: ${storeId}`);
    }

    // 4. Créer un produit de test
    console.log('\n📦 Étape 4: Création du produit de test...');
    
    const [productExists] = await db('products').where({ store_id: storeId }).select('id');
    let productId;
    
    if (productExists) {
      productId = productExists.id;
      console.log(`  ✅ Produit existant trouvé: ${productId}`);
    } else {
      // Récupérer une catégorie existante ou en créer une
      let categoryId;
      const [categoryExists] = await db('categories').where({ status: 'active' }).select('id').limit(1);
      
      if (categoryExists) {
        categoryId = categoryExists.id;
      } else {
        const [category] = await db('categories').insert({
          name: 'Test',
          slug: 'test-' + Date.now(),
          status: 'active'
        }).returning('id');
        categoryId = category.id || category;
      }

      const [product] = await db('products').insert({
        store_id: storeId,
        category_id: categoryId,
        name: 'Produit Test Messagerie',
        slug: 'produit-test-' + Date.now(),
        description: 'Produit de test pour le système de messagerie',
        price: 10000,
        stock: 50,
        status: 'active'
      }).returning('id');
      productId = product.id || product;
      console.log(`  ✅ Produit créé: ${productId}`);
    }

    // 5. Tester la création d'une conversation
    console.log('\n💬 Étape 5: Test de création de conversation...');
    
    // Nettoyer les anciennes conversations de test
    await db('messages')
      .whereIn('conversation_id', function() {
        this.select('id').from('conversations')
          .where({ customer_id: clientId, vendor_id: vendorId });
      })
      .del();
    
    await db('conversations')
      .where({ customer_id: clientId, vendor_id: vendorId })
      .del();
    
    console.log('  🧹 Anciennes conversations nettoyées');

    // Créer une nouvelle conversation
    const [conversation] = await db('conversations').insert({
      customer_id: clientId,
      vendor_id: vendorId,
      product_id: productId,
      status: 'active'
    }).returning('*');

    const conversationId = conversation.id || conversation;
    console.log(`  ✅ Conversation créée: ${conversationId}`);

    // 6. Tester l'envoi de messages
    console.log('\n📧 Étape 6: Test d\'envoi de messages...');
    
    // Message du client
    const [message1] = await db('messages').insert({
      conversation_id: conversationId,
      sender_id: clientId,
      sender_type: 'customer',
      content: 'Bonjour, je suis intéressé par ce produit. Est-il disponible ?'
    }).returning('*');
    console.log('  ✅ Message client envoyé:', message1.id || message1);

    // Message du vendeur
    const [message2] = await db('messages').insert({
      conversation_id: conversationId,
      sender_id: vendorId,
      sender_type: 'vendor',
      content: 'Bonjour ! Oui, ce produit est disponible en stock. Puis-je vous aider ?'
    }).returning('*');
    console.log('  ✅ Message vendeur envoyé:', message2.id || message2);

    // 7. Vérifier la récupération des conversations
    console.log('\n📋 Étape 7: Vérification de la récupération des conversations...');
    
    const clientConversations = await db('conversations')
      .where({ customer_id: clientId })
      .orWhere({ vendor_id: clientId });
    console.log(`  ✅ Conversations du client: ${clientConversations.length}`);

    const vendorConversations = await db('conversations')
      .where({ vendor_id: vendorId })
      .orWhere({ customer_id: vendorId });
    console.log(`  ✅ Conversations du vendeur: ${vendorConversations.length}`);

    // 8. Vérifier les messages de la conversation
    console.log('\n📨 Étape 8: Vérification des messages...');
    
    const messages = await db('messages')
      .where({ conversation_id: conversationId })
      .orderBy('created_at', 'asc');
    
    console.log(`  ✅ Messages dans la conversation: ${messages.length}`);
    messages.forEach((msg, i) => {
      console.log(`    ${i + 1}. [${msg.sender_type}] ${msg.content.substring(0, 50)}...`);
    });

    // 9. Test du problème "conversation avec soi-même"
    console.log('\n⚠️  Étape 9: Test du problème "conversation avec soi-même"...');
    
    try {
      await db('conversations').insert({
        customer_id: clientId,
        vendor_id: clientId, // Même ID !
        status: 'active'
      });
      console.log('  ❌ PROBLÈME: La base permet de créer une conversation avec soi-même !');
    } catch (error) {
      console.log('  ✅ OK: La base empêche les conversations avec soi-même');
    }

    // 10. Vérifier la structure du produit avec owner_id
    console.log('\n🔍 Étape 10: Vérification de la structure produit...');
    
    const productWithStore = await db('products as p')
      .select([
        'p.id',
        'p.name',
        'p.store_id',
        's.owner_id',
        's.name as store_name',
        'u.first_name as owner_first_name',
        'u.last_name as owner_last_name',
        'u.role as owner_role'
      ])
      .leftJoin('stores as s', 'p.store_id', 's.id')
      .leftJoin('users as u', 's.owner_id', 'u.id')
      .where('p.id', productId)
      .first();
    
    console.log('  📦 Produit:', {
      id: productWithStore.id,
      name: productWithStore.name,
      store_id: productWithStore.store_id,
      owner_id: productWithStore.owner_id,
      owner_name: `${productWithStore.owner_first_name} ${productWithStore.owner_last_name}`,
      owner_role: productWithStore.owner_role
    });

    // Résumé
    console.log('\n' + '='.repeat(60));
    console.log('📊 RÉSUMÉ DU TEST');
    console.log('='.repeat(60));
    console.log(`✅ Client ID: ${clientId}`);
    console.log(`✅ Vendeur ID: ${vendorId}`);
    console.log(`✅ Boutique ID: ${storeId}`);
    console.log(`✅ Produit ID: ${productId}`);
    console.log(`✅ Conversation ID: ${conversationId}`);
    console.log(`✅ Messages envoyés: ${messages.length}`);
    console.log('\n💡 SOLUTION POUR LE FRONTEND:');
    console.log('   Pour contacter le vendeur depuis un produit:');
    console.log('   1. Récupérer product.store_id');
    console.log('   2. Récupérer store.owner_id depuis la table stores');
    console.log('   3. Utiliser store.owner_id comme vendorId dans createConversation()');
    console.log('');
    console.log('   OU bien enrichir l\'API /api/products/:id pour inclure vendor_id:');
    console.log('   SELECT p.*, s.owner_id as vendor_id FROM products p');
    console.log('   LEFT JOIN stores s ON p.store_id = s.id');
    console.log('');

  } catch (error) {
    console.error('\n❌ ERREUR:', error.message);
    console.error(error);
  } finally {
    await db.destroy();
    console.log('\n✅ Connexion fermée\n');
  }
}

// Exécuter le test
testMessagingSystem();
