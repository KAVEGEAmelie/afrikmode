/**
 * Script Node.js pour réinitialiser un compte utilisateur
 * Usage: node scripts/reset_user_account.js ameliekavege8@gmail.com
 */

require('dotenv').config({ path: './config.env' });
const db = require('../src/config/database');

async function resetUserAccount(email) {
  try {
    console.log(`\n🔄 Réinitialisation du compte: ${email}\n`);

    // 1. Trouver l'utilisateur
    const user = await db('users')
      .where({ email })
      .first();

    if (!user) {
      console.error(`❌ Utilisateur non trouvé: ${email}`);
      process.exit(1);
    }

    console.log('📋 Utilisateur trouvé:');
    console.log(`   - ID: ${user.id}`);
    console.log(`   - Email: ${user.email}`);
    console.log(`   - Rôle actuel: ${user.role}`);
    console.log(`   - Statut: ${user.status}\n`);

    // 2. Trouver la boutique associée
    const store = await db('stores')
      .where({ owner_id: user.id })
      .first();

    if (store) {
      console.log('🏪 Boutique trouvée:');
      console.log(`   - ID: ${store.id}`);
      console.log(`   - Nom: ${store.name}`);
      console.log(`   - Statut: ${store.status}`);
      console.log(`   - Numéro candidature: ${store.application_number || 'N/A'}\n`);
    }

    // 3. Réinitialiser le rôle
    await db('users')
      .where({ id: user.id })
      .update({
        role: 'customer',
        updated_at: db.fn.now()
      });

    console.log('✅ Rôle réinitialisé en "customer"');

    // 4. Optionnel: Remettre la boutique en statut 'pending'
    if (store) {
      await db('stores')
        .where({ id: store.id })
        .update({
          status: 'pending',
          is_verified: false,
          updated_at: db.fn.now()
        });
      console.log('✅ Boutique remise en statut "pending"');
    }

    // 5. Vérifier le résultat
    const updatedUser = await db('users')
      .where({ id: user.id })
      .first();

    console.log('\n📊 Résultat:');
    console.log(`   - Nouveau rôle: ${updatedUser.role}`);
    console.log(`   - Statut: ${updatedUser.status}`);

    if (store) {
      const updatedStore = await db('stores')
        .where({ id: store.id })
        .first();
      console.log(`   - Statut boutique: ${updatedStore.status}`);
    }

    console.log('\n✅ Réinitialisation terminée avec succès!\n');

    process.exit(0);

  } catch (error) {
    console.error('❌ Erreur lors de la réinitialisation:', error);
    process.exit(1);
  }
}

// Récupérer l'email depuis les arguments
const email = process.argv[2];

if (!email) {
  console.error('❌ Usage: node scripts/reset_user_account.js <email>');
  console.error('   Exemple: node scripts/reset_user_account.js ameliekavege8@gmail.com');
  process.exit(1);
}

resetUserAccount(email);



