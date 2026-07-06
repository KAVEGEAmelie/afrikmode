const db = require('./src/config/database');

async function checkPaymentStatus() {
  console.log('\n🔍 Vérification des paiements en attente\n');

  try {
    const pendingOrders = await db('orders')
      .where('payment_status', 'pending')
      .whereNull('deleted_at')
      .orderBy('created_at', 'desc')
      .limit(10)
      .select([
        'id',
        'order_number',
        'customer_id',
        'total_amount',
        'payment_method',
        'payment_status',
        'status',
        'payment_reference',
        'created_at'
      ]);

    console.log(`📊 Total commandes en attente de paiement: ${pendingOrders.length}\n`);

    for (const order of pendingOrders) {
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log(`📦 Commande: ${order.order_number}`);
      console.log(`   Montant: ${order.total_amount} FCFA`);
      console.log(`   💳 Méthode de paiement: ${order.payment_method}`);
      console.log(`   📍 Statut commande: ${order.status}`);
      console.log(`   💰 Statut paiement: ${order.payment_status}`);
      console.log(`   🔗 Référence: ${order.payment_reference || 'Aucune'}`);
      console.log(`   📅 Créée le: ${new Date(order.created_at).toLocaleString('fr-FR')}`);
      
      // Explication selon la méthode
      const explanations = {
        'cash_on_delivery': '   ℹ️  Paiement à la livraison - Normal que ce soit en attente',
        'tmoney': '   ⚠️  Tmoney - Vérifier la confirmation de l\'opérateur',
        'flooz': '   ⚠️  Flooz - Vérifier la confirmation de l\'opérateur',
        'orange_money': '   ⚠️  Orange Money - Vérifier la confirmation',
        'mtn_money': '   ⚠️  MTN Money - Vérifier la confirmation',
        'bank_transfer': '   ⚠️  Virement - Nécessite validation manuelle',
        'paypal': '   ⚠️  PayPal - Webhook peut-être pas reçu',
        'stripe': '   ⚠️  Stripe - Webhook peut-être pas reçu'
      };

      console.log(explanations[order.payment_method] || '   ℹ️  Méthode de paiement inconnue');
      console.log('');
    }

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    // Statistiques par méthode
    console.log('📈 Répartition par méthode de paiement:\n');
    const stats = await db('orders')
      .where('payment_status', 'pending')
      .whereNull('deleted_at')
      .select('payment_method')
      .count('* as count')
      .groupBy('payment_method');

    stats.forEach(stat => {
      console.log(`   ${stat.payment_method}: ${stat.count} commande(s)`);
    });

    console.log('\n✅ Vérification terminée\n');

  } catch (error) {
    console.error('❌ Erreur:', error.message);
  } finally {
    await db.destroy();
  }
}

checkPaymentStatus();
