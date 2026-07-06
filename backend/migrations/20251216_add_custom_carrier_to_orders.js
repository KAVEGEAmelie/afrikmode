/**
 * Migration: Ajouter les colonnes pour transporteur personnalisé
 */

exports.up = function(knex) {
  return knex.schema.table('orders', table => {
    // Informations du transporteur personnalisé
    table.string('custom_carrier_name', 200);
    table.string('custom_carrier_phone', 50);
    table.string('custom_carrier_email', 200);
  });
};

exports.down = function(knex) {
  return knex.schema.table('orders', table => {
    table.dropColumn('custom_carrier_name');
    table.dropColumn('custom_carrier_phone');
    table.dropColumn('custom_carrier_email');
  });
};
