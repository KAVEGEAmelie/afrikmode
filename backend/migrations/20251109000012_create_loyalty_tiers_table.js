/**
 * Migration: Create loyalty_tiers table
 * Description: Table pour définir les paliers de fidélité (bronze, silver, gold, etc.)
 * Date: 2025-11-09
 */

exports.up = function(knex) {
  return knex.schema.createTable('loyalty_tiers', (table) => {
    // Primary key
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));

    // Program association
    table.uuid('program_id').notNullable();
    table.foreign('program_id').references('id').inTable('loyalty_programs').onDelete('CASCADE');

    // Tier information
    table.string('name', 100).notNullable().comment('Nom: Bronze, Silver, Gold, Platinum');
    table.string('slug', 100).notNullable();
    table.text('description').comment('Description du palier');
    table.integer('level').notNullable().comment('Niveau (1, 2, 3, etc.)');

    // Requirements
    table.integer('min_points').notNullable().defaultTo(0).comment('Points minimum requis');
    table.decimal('min_spent', 12, 2).defaultTo(0).comment('Montant minimum dépensé');
    table.integer('min_orders').defaultTo(0).comment('Nombre minimum de commandes');

    // Benefits
    table.decimal('discount_percentage', 5, 2).defaultTo(0).comment('Pourcentage de réduction');
    table.decimal('points_multiplier', 5, 2).defaultTo(1).comment('Multiplicateur de points');
    table.json('benefits').comment('Bénéfices additionnels (JSON)');

    // Visual
    table.string('color', 50).comment('Couleur du palier (hex)');
    table.string('icon', 100).comment('Icône du palier');

    // Status
    table.boolean('is_active').defaultTo(true);
    table.integer('sort_order').defaultTo(0);

    // Timestamps
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());

    // Indexes
    table.index(['program_id']);
    table.index(['level']);
    table.index(['is_active']);
  });
};

exports.down = function(knex) {
  return knex.schema.dropTableIfExists('loyalty_tiers');
};

