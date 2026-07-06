const axios = require('axios');

const API_URL = 'http://localhost:3001/api';

async function testPaymentMethods() {
  console.log('\n🧪 Test des méthodes de paiement\n');

  // 1. Login
  console.log('🔐 Connexion...');
  const loginResponse = await axios.post(`${API_URL}/auth/login`, {
    email: 'kavegeamelie@gmail.com',
    password: 'Vendor123!'
  });

  const token = loginResponse.data.token || loginResponse.data.data?.token;
  console.log('✅ Connecté\n');

  // 2. Créer une commande de test
  console.log('📦 Création d\'une commande de test...');
  const orderResponse = await axios.get(`${API_URL}/vendor/orders`, {
    headers: { Authorization: `Bearer ${token}` }
  });

  const orders = orderResponse.data.orders || orderResponse.data.data?.orders || [];
  const testOrder = orders[0];

  if (!testOrder) {
    console.log('❌ Aucune commande disponible pour le test');
    return;
  }

  console.log(`✅ Commande test: ${testOrder.reference || testOrder.order_number}`);
  console.log(`   Montant: ${testOrder.total || testOrder.total_amount} FCFA\n`);

  // 3. Tester chaque méthode de paiement
  const paymentMethods = [
    { method: 'tmoney', phone: '+22890000000' },
    { method: 'flooz', phone: '+22890000001' },
    { method: 'orange_money', phone: '+22790000000' },
    { method: 'mtn_money', phone: '+22890000002' },
    { method: 'cash_on_delivery', phone: null },
    { method: 'bank_transfer', phone: null },
    { method: 'paypal', phone: null },
    { method: 'stripe', phone: null }
  ];

  for (const { method, phone } of paymentMethods) {
    try {
      console.log(`💳 Test de ${method}...`);
      
      const paymentData = {
        orderId: testOrder.id,
        paymentMethod: method,
        amount: testOrder.total || testOrder.total_amount,
        currency: 'FCFA',
        description: `Test paiement ${method}`
      };

      if (phone) {
        paymentData.phoneNumber = phone;
      }

      const response = await axios.post(
        `${API_URL}/payments/initiate`,
        paymentData,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      console.log(`   ✅ ${method}: ${response.data.message || 'Succès'}`);
      console.log(`      Transaction ID: ${response.data.data?.transactionId || 'N/A'}\n`);

    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message;
      console.log(`   ❌ ${method}: ${errorMsg}\n`);
    }
  }

  console.log('✅ Tests terminés\n');
}

testPaymentMethods().catch(console.error);
