const db = require('./src/config/database');
const bcrypt = require('bcryptjs');

async function checkAndSetupJeanAccount() {
  console.log('\n🔧 Configuration du compte Jean Dupont\n');

  try {
    const user = await db('users')
      .where('email', 'moi009558@gmail.com')
      .first();

    if (!user) {
      console.error('❌ Compte moi009558@gmail.com introuvable');
      process.exit(1);
    }

    console.log('✅ Compte trouvé:', user.first_name, user.last_name);
    console.log('   ID:', user.id);
    console.log('   Rôle:', user.role);

    // Mettre à jour le mot de passe
    const hashedPassword = await bcrypt.hash('Client123!', 10);
    await db('users')
      .where('id', user.id)
      .update({
        password_hash: hashedPassword,
        email_verified: true,
        status: 'active',
        updated_at: db.fn.now()
      });

    console.log('✅ Mot de passe mis à jour: Client123!');
    console.log('✅ Email vérifié: Oui');
    console.log('✅ Status: active');

    console.log('\n✅ Configuration terminée');
    console.log('\n📋 Credentials:');
    console.log('   Email: moi009558@gmail.com');
    console.log('   Password: Client123!');

  } catch (error) {
    console.error('❌ Erreur:', error.message);
  } finally {
    await db.destroy();
  }
}

checkAndSetupJeanAccount();
