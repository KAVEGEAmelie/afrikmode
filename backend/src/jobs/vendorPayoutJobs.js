/**
 * Cron Jobs pour le système de paiement vendeur
 * 
 * Configuration des tâches planifiées :
 * 1. Transfert des fonds de "pending" vers "available" après 7 jours
 * 2. Confirmation automatique des livraisons après 14 jours
 */

const cron = require('node-cron');
const vendorPayoutService = require('../services/vendorPayoutService');

/**
 * Initialiser tous les cron jobs
 */
const initCronJobs = () => {
  
  // Tâche quotidienne : Traiter les paiements en attente (tous les jours à 02:00)
  cron.schedule('0 2 * * *', async () => {
    console.log('⏰ [CRON] Démarrage du traitement des paiements en attente...');
    
    try {
      const result = await vendorPayoutService.processPendingPayouts();
      console.log(`✅ [CRON] ${result.processedCount} paiements traités`);
    } catch (error) {
      console.error('❌ [CRON] Erreur traitement paiements:', error);
    }
  });
  
  // Tâche quotidienne : Confirmation automatique des livraisons (tous les jours à 03:00)
  cron.schedule('0 3 * * *', async () => {
    console.log('⏰ [CRON] Démarrage de la confirmation automatique des livraisons...');
    
    try {
      const result = await vendorPayoutService.autoConfirmDeliveries();
      console.log(`✅ [CRON] ${result.confirmedCount} livraisons auto-confirmées`);
    } catch (error) {
      console.error('❌ [CRON] Erreur confirmation automatique:', error);
    }
  });
  
  console.log('✅ Cron jobs initialisés:');
  console.log('   - Traitement paiements pending → available (02:00 quotidien)');
  console.log('   - Confirmation automatique livraisons (03:00 quotidien)');
};

/**
 * Exécuter manuellement le traitement des paiements
 * Utile pour les tests ou l'exécution manuelle
 */
const manualProcessPendingPayouts = async () => {
  try {
    console.log('🔧 Exécution manuelle: traitement des paiements...');
    const result = await vendorPayoutService.processPendingPayouts();
    console.log(`✅ ${result.processedCount} paiements traités`);
    return result;
  } catch (error) {
    console.error('❌ Erreur:', error);
    throw error;
  }
};

/**
 * Exécuter manuellement la confirmation des livraisons
 * Utile pour les tests ou l'exécution manuelle
 */
const manualAutoConfirmDeliveries = async () => {
  try {
    console.log('🔧 Exécution manuelle: confirmation automatique...');
    const result = await vendorPayoutService.autoConfirmDeliveries();
    console.log(`✅ ${result.confirmedCount} livraisons confirmées`);
    return result;
  } catch (error) {
    console.error('❌ Erreur:', error);
    throw error;
  }
};

module.exports = {
  initCronJobs,
  manualProcessPendingPayouts,
  manualAutoConfirmDeliveries
};
