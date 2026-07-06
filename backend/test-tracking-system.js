const knex = require('knex')(require('./knexfile').development);

async function testTrackingSystem() {
  try {
    console.log('🚀 Test du système de suivi amélioré\n');

    // 1. Trouver une commande à mettre à jour
    const order = await knex('orders')
      .where('status', 'processing')
      .first();

    if (!order) {
      console.log('❌ Aucune commande en préparation trouvée');
      process.exit(0);
    }

    console.log('📦 Commande trouvée:', {
      id: order.id,
      reference: order.reference,
      status: order.status
    });

    // 2. Générer un numéro de suivi
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const random = Math.floor(1000 + Math.random() * 9000);
    const trackingNumber = `AFM-${year}${month}${day}-${random}`;

    console.log('\n✅ Numéro de suivi généré:', trackingNumber);

    // 3. Mettre à jour la commande avec transporteur personnalisé
    await knex('orders')
      .where('id', order.id)
      .update({
        status: 'shipped',
        tracking_number: trackingNumber,
        carrier: 'custom',
        custom_carrier_name: 'Transport Express Lomé',
        custom_carrier_phone: '+228 90 12 34 56',
        custom_carrier_email: 'contact@transport-lome.tg',
        updated_at: knex.fn.now()
      });

    console.log('\n✅ Commande mise à jour avec transporteur personnalisé');

    // 4. Vérifier les données
    const updatedOrder = await knex('orders')
      .where('id', order.id)
      .first();

    console.log('\n📊 Résultat:');
    console.log({
      tracking_number: updatedOrder.tracking_number,
      carrier: updatedOrder.carrier,
      custom_carrier_name: updatedOrder.custom_carrier_name,
      custom_carrier_phone: updatedOrder.custom_carrier_phone,
      custom_carrier_email: updatedOrder.custom_carrier_email,
      status: updatedOrder.status
    });

    console.log('\n✅ Test terminé avec succès !');
    console.log('\n🔍 Vérification côté client:');
    console.log('   1. Allez sur la page "Mes commandes"');
    console.log('   2. Cliquez sur la commande:', updatedOrder.reference);
    console.log('   3. Vous devriez voir:');
    console.log('      - Numéro de suivi:', trackingNumber);
    console.log('      - Transporteur personnalisé avec téléphone et email cliquables');

  } catch (error) {
    console.error('❌ Erreur:', error.message);
  } finally {
    await knex.destroy();
  }
}

testTrackingSystem();
