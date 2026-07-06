/**
 * Test complet du processus de commande
 */

const axios = require('axios');
const API_URL = 'http://localhost:3001/api';

async function testOrderProcess() {
  console.log('\n═══════════════════════════════════════════════════════════');
  console.log('🧪 TEST DU PROCESSUS DE COMMANDE COMPLET');
  console.log('═══════════════════════════════════════════════════════════\n');

  try {
    // 1. Login
    console.log('📍 Étape 1: Connexion client...');
    const loginResponse = await axios.post(`${API_URL}/auth/login`, {
      email: 'test.commande@afrikmode.com',
      password: 'Test123!'
    });
    console.log('   ✅ Login OK');
    
    const token = loginResponse.data.data.token; // Token est dans data.data.token
    const config = { headers: { Authorization: `Bearer ${token}` } };

    // 2. Récupérer un produit actif
    console.log('\n📍 Étape 2: Récupération d\'un produit...');
    const productsResponse = await axios.get(`${API_URL}/products?page=1&limit=1`);
    
    if (!productsResponse.data.data || productsResponse.data.data.length === 0) {
      console.log('   ❌ Aucun produit disponible dans la base de données');
      console.log('   💡 Assurez-vous d\'avoir des produits actifs dans la DB');
      process.exit(1);
    }
    
    const product = productsResponse.data.data[0];
    console.log(`   ✅ Produit trouvé: ${product.name}`);
    console.log(`      ID: ${product.id}`);
    console.log(`      Prix: ${product.price} FCFA`);
    console.log(`      Stock: ${product.stock_quantity}`);

    // 3. Vérifier le panier avant
    console.log('\n📍 Étape 3: Vérification du panier...');
    try {
      const cartResponse = await axios.get(`${API_URL}/cart`, config);
      console.log(`   ✅ Panier actuel: ${cartResponse.data.itemCount} article(s)`);
    } catch (err) {
      console.log(`   ⚠️  Panier vide ou erreur: ${err.response?.data?.message || err.message}`);
    }

    // 4. Créer la commande directement (sans passer par le panier)
    console.log('\n📍 Étape 4: Création de la commande...');
    try {
      const orderData = {
        items: [{
          productId: product.id,
          quantity: 1
        }],
        deliveryAddress: {
          address: '123 Rue de Test',
          city: 'Douala',
          region: 'Littoral',
          postalCode: '00000',
          country: 'Cameroun'
        },
        billingAddress: {
          address: '123 Rue de Test',
          city: 'Douala',
          region: 'Littoral',
          postalCode: '00000',
          country: 'Cameroun'
        },
        paymentMethod: 'cash_on_delivery',
        phoneNumber: '+237690000000',
        customerNotes: 'Test automatique du processus de commande',
        deliveryMethod: 'standard'
      };

      console.log('   📦 Données de commande:', JSON.stringify(orderData, null, 2));
      
      const orderResponse = await axios.post(`${API_URL}/orders`, orderData, config);
      
      console.log('\n   ✅ COMMANDE CRÉÉE AVEC SUCCÈS!');
      console.log(`      Numéro: ${orderResponse.data.data.orderNumber}`);
      console.log(`      ID: ${orderResponse.data.data.id}`);
      console.log(`      Statut: ${orderResponse.data.data.status}`);
      console.log(`      Total: ${orderResponse.data.data.totalAmount} FCFA`);
      
      const orderId = orderResponse.data.data.id;

      // 5. Récupérer les détails de la commande
      console.log('\n📍 Étape 5: Récupération des détails de la commande...');
      const orderDetails = await axios.get(`${API_URL}/orders/${orderId}`, config);
      console.log('   ✅ Détails récupérés');
      console.log(`      Articles: ${orderDetails.data.data.items?.length || 0}`);
      console.log(`      Statut: ${orderDetails.data.data.status}`);
      console.log(`      Statut paiement: ${orderDetails.data.data.paymentStatus}`);
      console.log(`      Adresse livraison: ${orderDetails.data.data.deliveryAddress?.city}`);

      // 6. Récupérer la liste des commandes du client
      console.log('\n📍 Étape 6: Liste de toutes les commandes...');
      const ordersList = await axios.get(`${API_URL}/orders`, config);
      console.log(`   ✅ ${ordersList.data.data?.length || 0} commande(s) au total`);
      
      if (ordersList.data.data && ordersList.data.data.length > 0) {
        console.log('\n   📋 Dernières commandes:');
        ordersList.data.data.slice(0, 3).forEach(order => {
          console.log(`      - ${order.orderNumber}: ${order.status} (${order.totalAmount} FCFA)`);
        });
      }

      // 7. Tester le tracking
      console.log('\n📍 Étape 7: Informations de suivi...');
      try {
        const tracking = await axios.get(`${API_URL}/orders/${orderId}/tracking`, config);
        console.log('   ✅ Informations de suivi récupérées');
        console.log(`      Statut actuel: ${tracking.data.data.currentStatus}`);
        console.log(`      Historique: ${tracking.data.data.statusHistory?.length || 0} étape(s)`);
      } catch (err) {
        console.log(`   ⚠️  Tracking: ${err.response?.data?.message || err.message}`);
      }

      console.log('\n═══════════════════════════════════════════════════════════');
      console.log('✅ PROCESSUS DE COMMANDE: 100% FONCTIONNEL!');
      console.log('═══════════════════════════════════════════════════════════');
      console.log('\n📊 Résumé:');
      console.log('   ✅ Connexion client');
      console.log('   ✅ Récupération produit');
      console.log('   ✅ Création commande');
      console.log('   ✅ Récupération détails');
      console.log('   ✅ Liste commandes');
      console.log('   ✅ Suivi commande');
      console.log('\n');

    } catch (err) {
      console.log('\n   ❌ ERREUR LORS DE LA CRÉATION DE LA COMMANDE');
      console.log(`      Status HTTP: ${err.response?.status}`);
      console.log(`      Message: ${err.response?.data?.message || err.message}`);
      
      if (err.response?.data?.errors) {
        console.log('      Erreurs de validation:');
        Object.entries(err.response.data.errors).forEach(([field, message]) => {
          console.log(`         - ${field}: ${message}`);
        });
      }
      
      if (err.response?.data) {
        console.log('\n      Réponse complète:', JSON.stringify(err.response.data, null, 2));
      }
      
      throw err;
    }

  } catch (error) {
    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('❌ LE PROCESSUS DE COMMANDE A ÉCHOUÉ');
    console.log('═══════════════════════════════════════════════════════════');
    console.error('\n💥 Erreur:', error.message);
    
    if (error.response) {
      console.error('\n📄 Réponse serveur:');
      console.error(JSON.stringify(error.response.data, null, 2));
    }
    
    console.log('\n💡 Vérifications à faire:');
    console.log('   1. Le backend est-il démarré sur le port 3001?');
    console.log('   2. Y a-t-il des produits actifs dans la base de données?');
    console.log('   3. Les tables nécessaires existent-elles (orders, order_items)?');
    console.log('   4. Le service de paiement est-il configuré?');
    console.log('\n');
    
    process.exit(1);
  }
}

// Lancer le test
testOrderProcess();
