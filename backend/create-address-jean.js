const db = require('./src/config/database');

async function createAddressForJean() {
  console.log('\n📍 Création d\'une adresse pour Jean Dupont\n');

  try {
    const user = await db('users')
      .where('email', 'moi009558@gmail.com')
      .first();

    if (!user) {
      console.error('❌ Utilisateur introuvable');
      process.exit(1);
    }

    // Créer l'adresse
    await db('addresses').insert({
      user_id: user.id,
      address_line_1: 'Quartier Adidogomé',
      address_line_2: 'Près du marché',
      city: 'Lomé',
      state: '',
      postal_code: '04BP144',
      country: 'Togo',
      phone: '+22890000000',
      is_default: true,
      created_at: db.fn.now(),
      updated_at: db.fn.now()
    });

    console.log('✅ Adresse créée avec succès pour Jean Dupont');
    console.log('   📍 Adidogomé, Lomé, Togo');

  } catch (error) {
    console.error('❌ Erreur:', error.message);
  } finally {
    await db.destroy();
  }
}

createAddressForJean();
