/**
 * Migration: Add vendor_id to shipping_zones
 * Description: Les zones de livraison sont définies par chaque vendeur
 */

exports.up = function(knex) {
  return knex.schema.alterTable('shipping_zones', (table) => {
    table.uuid('vendor_id').nullable()
      .references('id').inTable('users').onDelete('CASCADE')
      .comment('Vendeur propriétaire de la zone');
    table.index(['vendor_id']);
  });
};

exports.down = function(knex) {
  return knex.schema.alterTable('shipping_zones', (table) => {
    table.dropIndex(['vendor_id']);
    table.dropColumn('vendor_id');
  });
};
