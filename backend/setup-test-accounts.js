/**
 * Trouver ou créer un compte admin pour les tests
 */

const db = require('./src/config/database');
const bcrypt = require('bcryptjs');

async function setupTestAccounts() {
  console.log('\n🔧 CONFIGURATION DES COMPTES DE TEST\n');
  
  // Chercher un admin existant
  const admin = await db('users')
    .where({ role: 'admin' })
    .first();
  
  if (admin) {
    console.log('✅ Compte admin trouvé:');
    console.log(`   Email: ${admin.email}`);
    console.log(`   ID: ${admin.id}`);
    console.log(`   Status: ${admin.status}`);
    console.log(`   Email vérifié: ${admin.email_verified ? 'Oui' : 'Non'}`);
    
    // Mettre à jour le mot de passe pour les tests
    const testPassword = 'Admin123!';
    const hashedPassword = await bcrypt.hash(testPassword, 12);
    
    await db('users')
      .where({ id: admin.id })
      .update({
        password_hash: hashedPassword,
        email_verified: true,
        status: 'active'
      });
    
    console.log(`\n✅ Mot de passe mis à jour pour les tests: ${testPassword}`);
  } else {
    console.log('❌ Aucun compte admin trouvé');
    console.log('\n📝 Création d\'un compte admin...');
    
    const testPassword = 'Admin123!';
    const hashedPassword = await bcrypt.hash(testPassword, 12);
    
    const [adminId] = await db('users')
      .insert({
        email: 'admin@test.com',
        password_hash: hashedPassword,
        first_name: 'Admin',
        last_name: 'Test',
        role: 'admin',
        status: 'active',
        email_verified: true,
        phone: '+33600000000'
      })
      .returning('id');
    
    console.log(`✅ Compte admin créé: admin@test.com`);
    console.log(`   Mot de passe: ${testPassword}`);
    console.log(`   ID: ${adminId}`);
  }
  
  // Vérifier un compte client
  console.log('\n\n👤 Vérification compte client...');
  const customer = await db('users')
    .where({ email: 'ameliekavege8@gmail.com' })
    .first();
  
  if (customer) {
    const testPassword = 'Customer123!';
    const hashedPassword = await bcrypt.hash(testPassword, 12);
    
    await db('users')
      .where({ id: customer.id })
      .update({
        password_hash: hashedPassword,
        email_verified: true,
        status: 'active'
      });
    
    console.log(`✅ Compte client configuré: ameliekavege8@gmail.com`);
    console.log(`   Nouveau mot de passe: ${testPassword}`);
  }
  
  // Vérifier un compte vendeur
  console.log('\n\n🏪 Vérification compte vendeur...');
  const vendor = await db('users')
    .where({ role: 'vendor', email_verified: true })
    .first();
  
  if (vendor) {
    const testPassword = 'Vendor123!';
    const hashedPassword = await bcrypt.hash(testPassword, 12);
    
    await db('users')
      .where({ id: vendor.id })
      .update({
        password_hash: hashedPassword,
        status: 'active'
      });
    
    console.log(`✅ Compte vendeur configuré: ${vendor.email}`);
    console.log(`   Nouveau mot de passe: ${testPassword}`);
    
    // Vérifier la boutique
    const store = await db('stores')
      .where({ owner_id: vendor.id })
      .first();
    
    if (store) {
      console.log(`   Boutique: ${store.name}`);
    }
  }
  
  console.log('\n\n✅ COMPTES DE TEST CONFIGURÉS\n');
  console.log('📋 Récapitulatif:');
  console.log('─'.repeat(60));
  console.log('Admin:     admin@test.com / Admin123!');
  console.log('Client:    ameliekavege8@gmail.com / Customer123!');
  if (vendor) {
    console.log(`Vendeur:   ${vendor.email} / Vendor123!`);
  }
  console.log('\n💡 Vous pouvez maintenant lancer: node test-all-features.js\n');
  
  await db.destroy();
}

setupTestAccounts().catch(console.error);
