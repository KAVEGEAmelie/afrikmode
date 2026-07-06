/**
 * Script ponctuel: libère l'email d'un utilisateur soft-deleted
 * pour permettre la réinscription avec la même adresse.
 *
 * Usage: node fix-deleted-email.js
 */

require('dotenv').config({ path: './config.env' });
const db = require('./src/config/database');

const EMAIL_TO_FIX = 'moijuste755@gmail.com';

async function fixDeletedEmail() {
  console.log(`\n🔍 Recherche du compte supprimé: ${EMAIL_TO_FIX}`);

  const user = await db('users')
    .where({ email: EMAIL_TO_FIX })
    .first();

  if (!user) {
    console.log('✅ Aucun compte trouvé avec cet email — rien à faire.');
    process.exit(0);
  }

  if (!user.deleted_at) {
    console.log(`⚠️  Ce compte existe et n'est PAS supprimé (status: ${user.status}).`);
    console.log('   Action manuelle requise si vous voulez vraiment le supprimer.');
    process.exit(1);
  }

  const newEmail = `deleted_${user.id}_${Date.now()}@deleted.invalid`;

  await db('users')
    .where({ id: user.id })
    .update({ email: newEmail, updated_at: db.fn.now() });

  console.log(`✅ Email du compte supprimé anonymisé:`);
  console.log(`   Ancien: ${EMAIL_TO_FIX}`);
  console.log(`   Nouveau: ${newEmail}`);
  console.log(`\n   L'adresse ${EMAIL_TO_FIX} est maintenant libre pour réinscription.`);

  await db.destroy();
  process.exit(0);
}

fixDeletedEmail().catch(err => {
  console.error('❌ Erreur:', err.message);
  process.exit(1);
});
