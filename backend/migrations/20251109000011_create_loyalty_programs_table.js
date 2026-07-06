/**
 * Migration: Create loyalty_programs table
 * Description: Table pour définir les programmes de fidélité
 * Date: 2025-11-09
 */

exports.up = function(knex) {
  return knex.schema.createTable('loyalty_programs', (table) => {
    // Primary key
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));

    // Program information
    table.string('name', 255).notNullable().comment('Nom du programme');
    table.text('description').comment('Description du programme');
    table.string('slug', 255).notNullable().unique().comment('Slug unique');

    // Program type
    table.enum('type', [
      'points',
      'tiers',
      'hybrid'
    ]).notNullable().defaultTo('points');

    // Points configuration
    table.decimal('points_per_currency', 10, 2).defaultTo(1).comment('Points gagnés par unité de devise dépensée');
    table.decimal('currency_per_point', 10, 2).defaultTo(0.01).comment('Valeur d\'un point en devise');

    // Status
    table.boolean('is_active').defaultTo(true);
    table.timestamp('start_date').nullable();
    table.timestamp('end_date').nullable();

    // Settings
    table.json('settings').comment('Paramètres additionnels (JSON)');
    table.integer('min_points_to_redeem').defaultTo(100).comment('Points minimum pour échanger');

    // Timestamps
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());

    // Indexes
    table.index(['slug']);
    table.index(['is_active']);
  });
};

exports.down = function(knex) {
  return knex.schema.dropTableIfExists('loyalty_programs');
};

