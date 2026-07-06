/**
 * Migration: Add selected_color and selected_size to cart_items
 * Date: 2025-01-25
 */

exports.up = function(knex) {
  return knex.schema.alterTable('cart_items', (table) => {
    table.string('selected_color').nullable();
    table.string('selected_size').nullable();
  });
};

exports.down = function(knex) {
  return knex.schema.alterTable('cart_items', (table) => {
    table.dropColumn('selected_color');
    table.dropColumn('selected_size');
  });
};
