const db = require('./src/config/database');

async function testVendorOrdersCount() {
  try {
    console.log('🔍 Test du nombre de commandes vendeur...\n');
    
    // ID de l'utilisateur Amelie Kavege
    const userId = '0008f089-e383-4564-8bb9-20524a42b6a5';
    
    // Récupérer les boutiques du vendeur
    const stores = await db('stores')
      .where('owner_id', userId)
      .whereNull('deleted_at')
      .select('id', 'name');
    
    console.log(`🏪 Boutiques trouvées: ${stores.length}`);
    stores.forEach(store => console.log(`  - ${store.name} (${store.id})`));
    
    const storeIds = stores.map(s => s.id);
    
    if (storeIds.length === 0) {
      console.log('\n❌ Aucune boutique trouvée pour ce vendeur');
      process.exit(0);
    }
    
    // Récupérer les IDs de commandes contenant les produits du vendeur
    const vendorOrderIds = await db('order_items as oi')
      .join('products as p', 'oi.product_id', 'p.id')
      .whereIn('p.store_id', storeIds)
      .distinct('oi.order_id')
      .pluck('oi.order_id');
    
    console.log(`\n📦 Nombre de commandes contenant des produits du vendeur: ${vendorOrderIds.length}`);
    
    // Récupérer les détails des commandes
    const orders = await db('orders')
      .whereIn('id', vendorOrderIds)
      .select('id', 'order_number', 'status', 'total_amount', 'customer_name', 'created_at')
      .orderBy('created_at', 'desc');
    
    console.log(`\n📋 Liste des commandes:\n`);
    orders.forEach((order, i) => {
      console.log(`${i + 1}. ${order.order_number} - ${order.customer_name || 'Sans nom'} - ${order.status} - ${order.total_amount} FCFA`);
    });
    
    // Compter les produits par commande
    console.log(`\n📊 Nombre de produits du vendeur par commande:\n`);
    for (const orderId of vendorOrderIds.slice(0, 10)) { // Premiers 10
      const items = await db('order_items as oi')
        .join('products as p', 'oi.product_id', 'p.id')
        .where('oi.order_id', orderId)
        .whereIn('p.store_id', storeIds)
        .select('oi.id', 'p.name', 'oi.quantity');
      
      const order = orders.find(o => o.id === orderId);
      console.log(`  ${order?.order_number}: ${items.length} produit(s), ${items.reduce((sum, i) => sum + i.quantity, 0)} article(s)`);
    }
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur:', error);
    process.exit(1);
  }
}

testVendorOrdersCount();
