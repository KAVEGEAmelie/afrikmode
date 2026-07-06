require('dotenv').config({path: './config.env'});
const knex = require('knex')(require('./knexfile.js').development);

async function checkAdminUsers() {
  try {
    console.log('🔍 Recherche des comptes admin...\n');
    
    // Rechercher tous les utilisateurs avec rôle admin ou super_admin
    const adminUsers = await knex('users')
      .select('id', 'email', 'first_name', 'last_name', 'role', 'status')
      .whereIn('role', ['admin', 'super_admin'])
      .orderBy('created_at', 'desc');
    
    if (adminUsers.length === 0) {
      console.log('❌ Aucun compte admin trouvé');
    } else {
      console.log(`✅ ${adminUsers.length} compte(s) admin trouvé(s):\n`);
      adminUsers.forEach(user => {
        console.log(`📧 Email: ${user.email}`);
        console.log(`👤 Nom: ${user.first_name} ${user.last_name}`);
        console.log(`🎭 Rôle: ${user.role}`);
        console.log(`📊 Statut: ${user.status}`);
        console.log(`🆔 ID: ${user.id}`);
        console.log('---');
      });
    }
    
    // Rechercher spécifiquement l'utilisateur Amelie
    console.log('\n🔍 Recherche du compte Amelie...\n');
    const amelie = await knex('users')
      .select('id', 'email', 'first_name', 'last_name', 'role', 'status')
      .where('email', 'like', '%amelie%')
      .orWhere('email', 'like', '%kavege%')
      .first();
    
    if (amelie) {
      console.log('✅ Compte Amelie trouvé:');
      console.log(`📧 Email: ${amelie.email}`);
      console.log(`👤 Nom: ${amelie.first_name} ${amelie.last_name}`);
      console.log(`🎭 Rôle: ${amelie.role}`);
      console.log(`📊 Statut: ${amelie.status}`);
      
      if (amelie.role !== 'admin' && amelie.role !== 'super_admin') {
        console.log('\n⚠️ ATTENTION: Le compte Amelie n\'a pas le rôle admin!');
        console.log('💡 Pour corriger, exécutez:');
        console.log(`   UPDATE users SET role = 'super_admin' WHERE id = '${amelie.id}';`);
      }
    } else {
      console.log('❌ Compte Amelie non trouvé');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur:', error.message);
    process.exit(1);
  }
}

checkAdminUsers();
