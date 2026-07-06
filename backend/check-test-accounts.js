/**
 * Vérifier l'état des comptes de test
 */

const db = require('./src/config/database');

async function checkAccounts() {
  console.log('\n🔍 VÉRIFICATION DES COMPTES DE TEST\n');
  
  const emails = [
    'ameliekavege8@gmail.com',
    'amekentreprise@gmail.com'
  ];
  
  for (const email of emails) {
    console.log(`\n📧 ${email}`);
    console.log('─'.repeat(60));
    
    const user = await db('users')
      .where({ email })
      .first();
    
    if (!user) {
      console.log('❌ Compte inexistant');
      continue;
    }
    
    console.log(`✅ Compte trouvé`);
    console.log(`   ID: ${user.id}`);
    console.log(`   Nom: ${user.first_name} ${user.last_name}`);
    console.log(`   Rôle: ${user.role}`);
    console.log(`   Status: ${user.status}`);
    console.log(`   Email vérifié: ${user.email_verified ? '✅ Oui' : '❌ Non'}`);
    console.log(`   Créé le: ${user.created_at}`);
    
    // Vérifier si c'est un vendeur
    if (user.role === 'vendor') {
      const store = await db('stores')
        .where({ owner_id: user.id })
        .first();
      
      if (store) {
        console.log(`   Boutique: ${store.name} (${store.status})`);
      }
    }
  }
  
  // Créer un compte de test si nécessaire
  console.log('\n\n💡 SUGGESTION:');
  console.log('─'.repeat(60));
  console.log('Voulez-vous créer des comptes de test avec:');
  console.log('  • Email vérifié automatiquement');
  console.log('  • Mots de passe simples pour les tests');
  console.log('  • Différents rôles (customer, vendor, admin)');
  console.log('\nLancez: node create-test-accounts.js');
  
  await db.destroy();
}

checkAccounts().catch(console.error);
