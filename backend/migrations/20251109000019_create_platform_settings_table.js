/**
 * Migration: Create platform_settings table
 * Description: Table pour les paramètres globaux de la plateforme
 * Date: 2025-11-09
 */

exports.up = function(knex) {
  return knex.schema.createTable('platform_settings', (table) => {
    // Primary key
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));

    // Setting information
    table.string('key', 255).notNullable().unique().comment('Clé du paramètre');
    table.string('category', 100).notNullable().comment('general, payment, shipping, commission, etc.');
    table.string('name', 255).notNullable().comment('Nom du paramètre');
    table.text('description').comment('Description');

    // Value
    table.text('value').comment('Valeur (peut être JSON stringifié)');
    table.string('value_type', 50).defaultTo('string').comment('string, number, boolean, json, array');

    // Default value
    table.text('default_value').comment('Valeur par défaut');

    // Validation
    table.json('validation_rules').comment('Règles de validation (JSON)');
    table.boolean('is_required').defaultTo(false);
    table.boolean('is_public').defaultTo(false).comment('Visible côté frontend');

    // Grouping
    table.string('group', 100).comment('Groupe de paramètres');
    table.integer('sort_order').defaultTo(0);

    // Timestamps
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());

    // Indexes
    table.index(['key']);
    table.index(['category']);
    table.index(['group']);
  });
};

exports.down = function(knex) {
  return knex.schema.dropTableIfExists('platform_settings');
};

