/**
 * Migration: Add updated_at column to wishlist_items
 * Date: 2025-11-25
 */

exports.up = function(knex) {
  return knex.schema.table('wishlist_items', (table) => {
    table.timestamp('updated_at').defaultTo(knex.fn.now());
  });
};

exports.down = function(knex) {
  return knex.schema.table('wishlist_items', (table) => {
    table.dropColumn('updated_at');
  });
};
