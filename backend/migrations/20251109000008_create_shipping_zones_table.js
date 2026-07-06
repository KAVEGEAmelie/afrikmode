/**
 * Migration: Create shipping_zones table
 * Description: Table pour définir les zones de livraison
 * Date: 2025-11-09
 */

exports.up = function(knex) {
  return knex.schema.createTable('shipping_zones', (table) => {
    // Primary key
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));

    // Zone information
    table.string('name', 255).notNullable().comment('Nom de la zone (ex: Lomé Centre, Togo Nord)');
    table.text('description').comment('Description de la zone');
    
    // Geographic information
    table.string('country', 100).defaultTo('TG').comment('Pays');
    table.json('regions').comment('Régions incluses (JSON array)');
    table.json('cities').comment('Villes incluses (JSON array)');
    table.json('postal_codes').comment('Codes postaux inclus (JSON array)');

    // Zone type
    table.enum('zone_type', [
      'country',
      'region',
      'city',
      'postal_code',
      'custom'
    ]).notNullable().defaultTo('city');

    // Status
    table.boolean('is_active').defaultTo(true);
    table.integer('sort_order').defaultTo(0).comment('Ordre d\'affichage');

    // Timestamps
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());

    // Indexes
    table.index(['country']);
    table.index(['is_active']);
    table.index(['zone_type']);
  });
};

exports.down = function(knex) {
  return knex.schema.dropTableIfExists('shipping_zones');
};

