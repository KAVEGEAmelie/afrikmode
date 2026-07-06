/**
 * Migration: Add application_number to stores table
 * Date: 2025-11-13
 * Description: Ajoute le numéro de candidature pour le suivi des demandes vendeur
 */

exports.up = function(knex) {
  return knex.schema.table('stores', (table) => {
    table.string('application_number', 50).unique().nullable();
    table.index('application_number');
  });
};

exports.down = function(knex) {
  return knex.schema.table('stores', (table) => {
    table.dropIndex('application_number');
    table.dropColumn('application_number');
  });
};



