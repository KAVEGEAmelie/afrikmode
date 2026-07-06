const knex = require('knex')(require('./knexfile').development);

async function testPaymentWorkflow() {
  try {
    console.log('🔍 Test du workflow de paiement à la livraison\n');

    // Trouver une commande avec paiement à la livraison
    const codOrder = await knex('orders')
      .where('payment_method', 'cash_on_delivery')
      .whereIn('status', ['shipped', 'delivered'])
      .first();

    if (!codOrder) {
      console.log('❌ Aucune commande avec paiement à la livraison trouvée');
      process.exit(0);
    }

    console.log('📦 Commande trouvée:', {
      id: codOrder.id,
      reference: codOrder.reference,
      status: codOrder.status,
      payment_status: codOrder.payment_status,
      payment_method: codOrder.payment_method,
      confirmed_at: codOrder.confirmed_at,
      delivered_at: codOrder.delivered_at
    });

    console.log('\n📋 Étapes du workflow:');
    
    // 1. Vérifier l'état initial
    console.log('\n1️⃣ État initial:');
    console.log(`   - Statut: ${codOrder.status}`);
    console.log(`   - Paiement: ${codOrder.payment_status}`);
    console.log(`   - Confirmation client: ${codOrder.confirmed_at ? '✅ OUI' : '❌ NON'}`);
    
    // 2. Vérifier si le bouton "Confirmer la réception" doit apparaître côté client
    const clientCanConfirm = (codOrder.status === 'shipped' || codOrder.status === 'delivered') && !codOrder.confirmed_at;
    console.log('\n2️⃣ Côté CLIENT:');
    console.log(`   - Bouton "Confirmer la réception" visible: ${clientCanConfirm ? '✅ OUI' : '❌ NON'}`);
    if (!clientCanConfirm && !codOrder.confirmed_at) {
      console.log(`   ⚠️  Statut actuel: ${codOrder.status} (doit être "shipped" ou "delivered")`);
    }
    
    // 3. Vérifier si le bouton "Marquer comme payé" doit apparaître côté vendeur
    const vendorCanMarkPaid = codOrder.payment_status === 'pending' && 
                               codOrder.payment_method === 'cash_on_delivery' && 
                               codOrder.confirmed_at !== null;
    console.log('\n3️⃣ Côté VENDEUR:');
    console.log(`   - Affichage "Livraison confirmée": ${codOrder.confirmed_at ? '✅ OUI' : '❌ NON'}`);
    if (codOrder.confirmed_at) {
      console.log(`   - Date de confirmation: ${new Date(codOrder.confirmed_at).toLocaleString('fr-FR')}`);
    }
    console.log(`   - Bouton "Marquer comme payé" visible: ${vendorCanMarkPaid ? '✅ OUI' : '❌ NON'}`);
    
    if (!vendorCanMarkPaid) {
      console.log('\n   ⚠️  Conditions pour voir le bouton:');
      console.log(`      • payment_status === 'pending': ${codOrder.payment_status === 'pending' ? '✅' : '❌'} (actuel: ${codOrder.payment_status})`);
      console.log(`      • payment_method === 'cash_on_delivery': ${codOrder.payment_method === 'cash_on_delivery' ? '✅' : '❌'}`);
      console.log(`      • confirmed_at doit être rempli: ${codOrder.confirmed_at ? '✅' : '❌'}`);
    }

    // 4. Workflow complet
    console.log('\n📊 Résumé du workflow:');
    console.log('   1️⃣ Commande créée → status: "pending", payment: "pending"');
    console.log('   2️⃣ Vendeur expédie → status: "shipped"');
    console.log('   3️⃣ CLIENT voit "Confirmer la réception" ✅');
    console.log('   4️⃣ Client confirme → confirmed_at rempli, payment: "paid"');
    console.log('   5️⃣ VENDEUR voit "Livraison confirmée par le client" ✅');
    console.log('   6️⃣ Vendeur clique "Marquer comme payé" (si encore pending)');

    console.log('\n✅ Test terminé\n');

  } catch (error) {
    console.error('❌ Erreur:', error.message);
  } finally {
    await knex.destroy();
  }
}

testPaymentWorkflow();
