/**
 * Migration: Create loyalty_memberships table
 * Description: Table pour gérer l'adhésion des clients aux programmes de fidélité
 * Date: 2025-11-09
 */

exports.up = function(knex) {
  return knex.schema.createTable('loyalty_memberships', (table) => {
    // Primary key
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));

    // User association
    table.uuid('user_id').notNullable();
    table.foreign('user_id').references('id').inTable('users').onDelete('CASCADE');

    // Program association
    table.uuid('program_id').notNullable();
    table.foreign('program_id').references('id').inTable('loyalty_programs').onDelete('CASCADE');

    // Current tier
    table.uuid('current_tier_id').nullable();
    table.foreign('current_tier_id').references('id').inTable('loyalty_tiers').onDelete('SET NULL');

    // Points information
    table.integer('total_points').defaultTo(0).comment('Total des points accumulés');
    table.integer('available_points').defaultTo(0).comment('Points disponibles (non utilisés)');
    table.integer('used_points').defaultTo(0).comment('Points utilisés');
    table.integer('expired_points').defaultTo(0).comment('Points expirés');

    // Statistics
    table.decimal('total_spent', 12, 2).defaultTo(0).comment('Total dépensé dans le programme');
    table.integer('total_orders').defaultTo(0).comment('Nombre de commandes');
    table.integer('total_rewards_redeemed').defaultTo(0).comment('Nombre de récompenses échangées');

    // Tier progression
    table.timestamp('tier_upgraded_at').nullable().comment('Date de dernière montée de palier');
    table.timestamp('tier_expires_at').nullable().comment('Date d\'expiration du palier (si applicable)');

    // Status
    table.enum('status', ['active', 'inactive', 'suspended', 'expired']).defaultTo('active');
    table.timestamp('joined_at').defaultTo(knex.fn.now());

    // Timestamps
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());

    // Unique constraint: un utilisateur ne peut avoir qu'une adhésion par programme
    table.unique(['user_id', 'program_id']);

    // Indexes
    table.index(['user_id']);
    table.index(['program_id']);
    table.index(['current_tier_id']);
    table.index(['status']);
  });
};

exports.down = function(knex) {
  return knex.schema.dropTableIfExists('loyalty_memberships');
};

