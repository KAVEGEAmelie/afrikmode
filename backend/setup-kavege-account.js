const bcrypt = require('bcryptjs');
const db = require('./src/config/database');

async function setupKavegeAccount() {
  console.log('\n🔧 Configuration du compte kavegeamelie@gmail.com\n');

  try {
    // Vérifier si le compte existe
    const user = await db('users')
      .where('email', 'kavegeamelie@gmail.com')
      .first();

    if (!user) {
      console.error('❌ Compte kavegeamelie@gmail.com introuvable');
      process.exit(1);
    }

    console.log('✅ Compte trouvé:', user.first_name, user.last_name);
    console.log('   ID:', user.id);
    console.log('   Rôle:', user.role);

    // Mettre à jour le mot de passe
    const hashedPassword = await bcrypt.hash('Vendor123!', 10);
    await db('users')
      .where('id', user.id)
      .update({
        password_hash: hashedPassword,
        email_verified: true,
        status: 'active',
        updated_at: db.fn.now()
      });

    console.log('✅ Mot de passe mis à jour: Vendor123!');
    console.log('✅ Email vérifié: Oui');
    console.log('✅ Status: active');

    // Vérifier les boutiques
    const stores = await db('stores')
      .where('owner_id', user.id)
      .whereNull('deleted_at');

    console.log(`\n🏪 Boutiques: ${stores.length}`);
    stores.forEach((store, i) => {
      console.log(`   ${i + 1}. ${store.name} (${store.status})`);
    });

    console.log('\n✅ Configuration terminée');
    console.log('\n📋 Credentials:');
    console.log('   Email: kavegeamelie@gmail.com');
    console.log('   Password: Vendor123!');

  } catch (error) {
    console.error('❌ Erreur:', error.message);
  } finally {
    await db.destroy();
  }
}

setupKavegeAccount();
