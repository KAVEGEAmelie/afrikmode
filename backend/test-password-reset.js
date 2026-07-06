/**
 * Script de test pour la réinitialisation de mot de passe
 * Simule l'envoi d'email et affiche le lien de reset
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:3001/api';

async function testPasswordReset(email) {
  console.log('\n🔐 TEST RÉINITIALISATION MOT DE PASSE\n');
  console.log(`📧 Email: ${email}\n`);
  
  try {
    const response = await axios.post(`${BASE_URL}/auth/forgot-password`, {
      email: email
    });
    
    console.log('✅ Réponse API:', response.data);
    console.log('\n📝 VÉRIFIEZ LES LOGS DU BACKEND');
    console.log('Le lien de réinitialisation devrait apparaître dans la console du serveur\n');
    
    if (response.data.success) {
      console.log('💡 ASTUCE: En mode développement (MAIL_DEBUG=true),');
      console.log('   les emails ne sont PAS envoyés mais affichés dans les logs backend.');
      console.log('   Cherchez dans la console backend un message comme:');
      console.log('   "📧 ===== EMAIL DE RÉINITIALISATION DE MOT DE PASSE ====="');
      console.log('   puis copiez le lien qui commence par http://localhost:4200/reset-password?token=...\n');
    }
    
  } catch (error) {
    console.error('❌ Erreur:', error.response?.data || error.message);
  }
}

// Tester avec votre email
const emailToTest = process.argv[2] || 'ameliekavege8@gmail.com';
testPasswordReset(emailToTest);
