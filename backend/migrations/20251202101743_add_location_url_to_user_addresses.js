/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.alterTable('user_addresses', function(table) {
    table.text('location_url').nullable().comment('URL Google Maps de la localisation');
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.alterTable('user_addresses', function(table) {
    table.dropColumn('location_url');
  });
};
