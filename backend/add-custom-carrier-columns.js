const knex = require('knex')(require('./knexfile').development);

async function addCustomCarrierColumns() {
  try {
    console.log('🚀 Ajout des colonnes transporteur personnalisé...\n');

    // Vérifier si les colonnes existent déjà
    const hasColumns = await knex.schema.hasColumn('orders', 'custom_carrier_name');
    
    if (hasColumns) {
      console.log('✅ Les colonnes existent déjà');
      process.exit(0);
    }

    // Ajouter les colonnes
    await knex.schema.table('orders', table => {
      table.string('custom_carrier_name', 200);
      table.string('custom_carrier_phone', 50);
      table.string('custom_carrier_email', 200);
    });

    console.log('✅ Colonnes ajoutées avec succès:');
    console.log('   - custom_carrier_name');
    console.log('   - custom_carrier_phone');
    console.log('   - custom_carrier_email');

  } catch (error) {
    console.error('❌ Erreur:', error.message);
  } finally {
    await knex.destroy();
  }
}

addCustomCarrierColumns();
