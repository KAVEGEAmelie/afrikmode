/**
 * Script pour vérifier le statut d'une commande dans la base de données
 */

const db = require('./src/config/database');

async function checkOrder() {
  try {
    const orderId = '0a61149b-3a9c-40ad-9071-3416a1aa7c15';
    
    const order = await db('orders')
      .where({ id: orderId })
      .first();

    if (!order) {
      console.error('❌ Commande introuvable');
      process.exit(1);
    }

    console.log('\n📦 État actuel de la commande dans la BDD:\n');
    console.log('ID:', order.id);
    console.log('Numéro:', order.order_number);
    console.log('Statut:', order.status);
    console.log('confirmed_at:', order.confirmed_at);
    console.log('created_at:', order.created_at);
    console.log('updated_at:', order.updated_at);
    console.log('\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur:', error);
    process.exit(1);
  }
}

checkOrder();
