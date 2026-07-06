/**
 * Script pour réinitialiser la confirmation d'une commande
 * Permet de tester le bouton "Confirmer la réception"
 */

const db = require('./src/config/database');

async function resetOrderConfirmation() {
  try {
    // Mettre l'ID de la commande que vous voulez réinitialiser
    const orderId = '0a61149b-3a9c-40ad-9071-3416a1aa7c15'; // AFM-20251201-9704
    
    console.log(`🔄 Réinitialisation de la confirmation pour la commande ${orderId}...\n`);

    // Récupérer la commande
    const order = await db('orders')
      .where({ id: orderId })
      .first();

    if (!order) {
      console.error('❌ Commande introuvable');
      process.exit(1);
    }

    console.log(`📦 Commande: ${order.order_number}`);
    console.log(`📊 Statut actuel: ${order.status}`);
    console.log(`✅ confirmed_at actuel: ${order.confirmed_at}\n`);

    // Réinitialiser confirmed_at à NULL
    await db('orders')
      .where({ id: orderId })
      .update({
        confirmed_at: null,
        status: 'shipped' // S'assurer que le statut est "shipped"
      });

    console.log('✅ Confirmation réinitialisée avec succès !');
    console.log('📌 Le bouton "Confirmer la réception" devrait maintenant apparaître\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur:', error);
    process.exit(1);
  }
}

resetOrderConfirmation();
