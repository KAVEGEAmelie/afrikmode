const axios = require('axios');

const API_URL = 'http://localhost:3001/api';

async function testCreateOrder() {
  console.log('\n🛒 Test de création de commande complète\n');

  try {
    // 1. Login client
    console.log('🔐 Connexion client Jean Dupont...');
    const loginResponse = await axios.post(`${API_URL}/auth/login`, {
      email: 'moi009558@gmail.com',
      password: 'Client123!'
    });

    const token = loginResponse.data.token || loginResponse.data.data?.token;
    console.log('✅ Connecté\n');

    // 2. Vérifier le panier
    console.log('🛒 Vérification du panier...');
    const cartResponse = await axios.get(`${API_URL}/cart`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    const cartItems = cartResponse.data.items || cartResponse.data.data?.items || [];
    console.log(`   Panier: ${cartItems.length} article(s)`);
    
    if (cartItems.length === 0) {
      console.log('❌ Panier vide ! Ajoutez des produits d\'abord.');
      return;
    }

    cartItems.forEach((item, i) => {
      console.log(`   ${i + 1}. ${item.product_name} x${item.quantity} - ${item.price} FCFA`);
    });

    const total = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    console.log(`   Total: ${total} FCFA\n`);

    // 3. Récupérer adresse
    console.log('📍 Récupération de l\'adresse...');
    const addressResponse = await axios.get(`${API_URL}/users/addresses`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    const addresses = addressResponse.data.addresses || addressResponse.data.data?.addresses || [];
    let shippingAddress = addresses[0];

    if (!shippingAddress) {
      console.log('   ℹ️  Aucune adresse enregistrée, création d\'une adresse par défaut...');
      shippingAddress = {
        address_line_1: 'Adidogomé',
        city: 'Lomé',
        postal_code: '04BP144',
        country: 'Togo'
      };
    } else {
      console.log(`   ✅ Adresse: ${shippingAddress.city}, ${shippingAddress.country}\n`);
    }

    // 4. Créer la commande
    console.log('📦 Création de la commande...');
    const orderData = {
      items: cartItems.map(item => ({
        productId: item.product_id,
        quantity: item.quantity
      })),
      deliveryAddress: {
        address: shippingAddress.address_line_1 || shippingAddress.address || 'Quartier Adidogomé',
        address_line_1: shippingAddress.address_line_1 || shippingAddress.address || 'Quartier Adidogomé',
        city: shippingAddress.city || 'Lomé',
        country: shippingAddress.country || 'Togo',
        postal_code: shippingAddress.postal_code || '04BP144',
        phone: '+22890000000'
      },
      billingAddress: {
        address: shippingAddress.address_line_1 || shippingAddress.address || 'Quartier Adidogomé',
        address_line_1: shippingAddress.address_line_1 || shippingAddress.address || 'Quartier Adidogomé',
        city: shippingAddress.city || 'Lomé',
        country: shippingAddress.country || 'Togo',
        postal_code: shippingAddress.postal_code || '04BP144'
      },
      paymentMethod: 'cash_on_delivery',
      phoneNumber: '+22890000000',
      customerNotes: 'Test de commande depuis le script'
    };

    const orderResponse = await axios.post(`${API_URL}/orders`, orderData, {
      headers: { 
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    const order = orderResponse.data.order || orderResponse.data.data?.order;
    
    console.log('\n✅ COMMANDE CRÉÉE AVEC SUCCÈS !\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`📋 Référence: ${order.order_number || order.reference}`);
    console.log(`💰 Montant total: ${order.total_amount || order.total} FCFA`);
    console.log(`📍 Statut: ${order.status}`);
    console.log(`💳 Paiement: ${order.payment_status} (${order.payment_method})`);
    console.log(`🆔 ID: ${order.id}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    // 5. Vérifier le panier (doit être vide maintenant)
    console.log('🛒 Vérification du panier après commande...');
    const newCartResponse = await axios.get(`${API_URL}/cart`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    const newCartItems = newCartResponse.data.items || newCartResponse.data.data?.items || [];
    console.log(`   ${newCartItems.length === 0 ? '✅ Panier vidé automatiquement' : '⚠️ Panier non vidé'}\n`);

    // 6. Maintenant on peut initier le paiement (optionnel pour cash_on_delivery)
    if (order.payment_method !== 'cash_on_delivery') {
      console.log('💳 Initiation du paiement...');
      const paymentResponse = await axios.post(`${API_URL}/payments/initiate`, {
        orderId: order.id,
        paymentMethod: order.payment_method,
        amount: order.total_amount || order.total,
        currency: 'FCFA'
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      console.log(`   ✅ Paiement initié: ${paymentResponse.data.message || 'Succès'}\n`);
    } else {
      console.log('💵 Paiement à la livraison - Aucune action requise maintenant\n');
    }

    console.log('✅ Test terminé avec succès !\n');
    console.log('📌 Prochaines étapes:');
    console.log('   1. Le vendeur verra cette commande dans son dashboard');
    console.log('   2. Le vendeur peut confirmer la commande');
    console.log('   3. Le vendeur peut préparer et expédier');
    console.log('   4. Vous recevrez le suivi de livraison\n');

  } catch (error) {
    console.error('\n❌ Erreur:', error.response?.data?.message || error.message);
    if (error.response?.data) {
      console.error('Détails:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

testCreateOrder();
