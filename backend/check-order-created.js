const db = require('./src/config/database');

async function checkOrder() {
  try {
    const order = await db('orders')
      .where('id', '80d15ffd-0ecd-46f1-97a0-bd0c15971112')
      .first();

    console.log('\n📦 Détails de la commande créée:\n');
    console.log(JSON.stringify(order, null, 2));

    const items = await db('order_items')
      .where('order_id', order.id);

    console.log('\n📋 Articles dans la commande:\n');
    console.log(JSON.stringify(items, null, 2));

  } catch (error) {
    console.error('Erreur:', error.message);
  } finally {
    await db.destroy();
  }
}

checkOrder();
