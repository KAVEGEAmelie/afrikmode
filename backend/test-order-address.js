const db = require('./src/config/database');

async function testOrderAddress() {
  try {
    console.log('🔍 Test des adresses de livraison...\n');
    
    // Récupérer quelques commandes
    const orders = await db('orders')
      .select('id', 'order_number', 'delivery_address', 'billing_address', 'customer_name')
      .limit(5);
    
    console.log(`📦 ${orders.length} commandes trouvées:\n`);
    
    orders.forEach((order, index) => {
      console.log(`\n--- Commande ${index + 1}: ${order.order_number} ---`);
      console.log(`Client: ${order.customer_name}`);
      console.log(`\nAdresse de livraison (brute):`);
      console.log(order.delivery_address);
      console.log(`Type: ${typeof order.delivery_address}`);
      
      if (typeof order.delivery_address === 'string') {
        try {
          const parsed = JSON.parse(order.delivery_address);
          console.log(`\nAdresse parsée:`, parsed);
        } catch (e) {
          console.log(`\n❌ Erreur de parsing: ${e.message}`);
        }
      } else if (typeof order.delivery_address === 'object') {
        console.log(`\nAdresse (objet):`, order.delivery_address);
      }
    });
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur:', error);
    process.exit(1);
  }
}

testOrderAddress();
