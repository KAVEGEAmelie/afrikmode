require('dotenv').config({ path: './config.env' });
const db = require('./src/config/database');

async function checkUserAmelie() {
  try {
    console.log('\n🔍 Recherche de l\'utilisateur Amélie...\n');

    // Rechercher l'utilisateur par prénom (Amélie)
    const users = await db('users')
      .whereILike('first_name', '%Amélie%')
      .orWhereILike('first_name', '%Amelie%')
      .orWhereILike('email', '%amelie%')
      .select('*');

    if (users.length === 0) {
      console.log('❌ Aucun utilisateur trouvé avec le prénom "Amélie"');
      return;
    }

    console.log(`✅ ${users.length} utilisateur(s) trouvé(s) :\n`);

    for (const user of users) {
      console.log('═══════════════════════════════════════════════════════');
      console.log(`👤 Utilisateur : ${user.first_name} ${user.last_name || ''}`);
      console.log(`📧 Email : ${user.email}`);
      console.log(`🆔 ID : ${user.id}`);
      console.log(`👑 Rôle : ${user.role}`);
      console.log(`✅ Email vérifié : ${user.email_verified ? 'Oui' : 'Non'}`);
      console.log(`📅 Date de création : ${user.created_at}`);
      console.log('');

      // Vérifier les boutiques
      const stores = await db('stores')
        .where({ owner_id: user.id })
        .whereNull('deleted_at')
        .select('*')
        .orderBy('created_at', 'desc');

      console.log(`🏪 Boutiques : ${stores.length}`);
      
      if (stores.length > 0) {
        console.log('');
        stores.forEach((store, index) => {
          console.log(`  ${index + 1}. ${store.name}`);
          console.log(`     📍 Slug : ${store.slug}`);
          console.log(`     📊 Statut : ${store.status}`);
          console.log(`     ✅ Vérifiée : ${store.is_verified ? 'Oui' : 'Non'}`);
          console.log(`     🔢 Numéro candidature : ${store.application_number || 'N/A'}`);
          console.log(`     📅 Créée le : ${store.created_at}`);
          console.log(`     🆔 ID : ${store.id}`);
          console.log('');
        });
      } else {
        console.log('  Aucune boutique trouvée\n');
      }

      // Vérifier dans vendor_applications (ancien système)
      const vendorApplications = await db('vendor_applications')
        .where({ user_id: user.id })
        .select('*')
        .orderBy('submitted_at', 'desc');

      if (vendorApplications.length > 0) {
        console.log(`📝 Candidatures (vendor_applications) : ${vendorApplications.length}`);
        vendorApplications.forEach((app, index) => {
          console.log(`  ${index + 1}. ${app.store_name}`);
          console.log(`     📊 Statut : ${app.status}`);
          console.log(`     📅 Soumise le : ${app.submitted_at}`);
          console.log('');
        });
      }

      // Résumé
      console.log('📋 Résumé :');
      const activeStores = stores.filter(s => s.status === 'active');
      const pendingStores = stores.filter(s => s.status === 'pending');
      const closedStores = stores.filter(s => s.status === 'closed' || s.status === 'suspended');

      console.log(`  - Boutiques actives : ${activeStores.length}`);
      console.log(`  - Boutiques en attente : ${pendingStores.length}`);
      console.log(`  - Boutiques fermées/suspendues : ${closedStores.length}`);
      console.log(`  - Rôle utilisateur : ${user.role}`);
      
      if (user.role === 'vendor' || activeStores.length > 0) {
        console.log(`  ✅ Statut : VENDEUR`);
      } else if (pendingStores.length > 0) {
        console.log(`  ⏳ Statut : Candidature en cours`);
      } else {
        console.log(`  👤 Statut : Client`);
      }

      console.log('═══════════════════════════════════════════════════════\n');
    }

    console.log('✅ Vérification terminée\n');

  } catch (error) {
    console.error('❌ Erreur lors de la vérification:', error);
  } finally {
    await db.destroy();
  }
}

checkUserAmelie();

