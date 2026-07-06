require('dotenv').config({path: './config.env'});
const knex = require('knex')(require('./knexfile.js').development);

async function upgradeAmelieToSuperAdmin() {
  try {
    console.log('🔄 Mise à niveau du compte Amelie vers super_admin...\n');
    
    const userId = 'c35a0e40-725d-4dba-9869-920dcdb650eb';
    
    // Mettre à jour le rôle
    await knex('users')
      .where('id', userId)
      .update({
        role: 'super_admin',
        updated_at: knex.fn.now()
      });
    
    // Vérifier la mise à jour
    const updatedUser = await knex('users')
      .select('id', 'email', 'first_name', 'last_name', 'role', 'status')
      .where('id', userId)
      .first();
    
    console.log('✅ Mise à jour réussie!\n');
    console.log('Nouveau profil:');
    console.log(`📧 Email: ${updatedUser.email}`);
    console.log(`👤 Nom: ${updatedUser.first_name} ${updatedUser.last_name}`);
    console.log(`🎭 Rôle: ${updatedUser.role}`);
    console.log(`📊 Statut: ${updatedUser.status}`);
    console.log(`🆔 ID: ${updatedUser.id}`);
    
    console.log('\n🎉 Vous pouvez maintenant vous connecter et accéder au tableau de bord admin!');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur:', error.message);
    process.exit(1);
  }
}

upgradeAmelieToSuperAdmin();
