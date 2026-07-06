/**
 * Migration: Create loyalty_rewards table
 * Description: Table pour définir les récompenses échangeables avec des points
 * Date: 2025-11-09
 */

exports.up = function(knex) {
  return knex.schema.createTable('loyalty_rewards', (table) => {
    // Primary key
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));

    // Program association
    table.uuid('program_id').notNullable();
    table.foreign('program_id').references('id').inTable('loyalty_programs').onDelete('CASCADE');

    // Reward information
    table.string('name', 255).notNullable().comment('Nom de la récompense');
    table.text('description').comment('Description');
    table.string('type', 50).notNullable().comment('discount, free_shipping, product, cashback, other');

    // Cost
    table.integer('points_cost').notNullable().comment('Coût en points');
    table.decimal('cash_value', 10, 2).nullable().comment('Valeur équivalente en devise');

    // Reward details
    table.decimal('discount_percentage', 5, 2).nullable().comment('Pourcentage de réduction (si type=discount)');
    table.decimal('discount_amount', 10, 2).nullable().comment('Montant de réduction fixe');
    table.uuid('product_id').nullable().comment('Produit offert (si type=product)');
    table.foreign('product_id').references('id').inTable('products').onDelete('SET NULL');
    table.json('reward_data').comment('Données additionnelles selon le type (JSON)');

    // Availability
    table.integer('stock_quantity').nullable().comment('Stock disponible (null = illimité)');
    table.integer('usage_limit_per_user').nullable().comment('Limite d\'utilisation par utilisateur');
    table.timestamp('valid_from').nullable();
    table.timestamp('valid_until').nullable();

    // Status
    table.boolean('is_active').defaultTo(true);
    table.integer('sort_order').defaultTo(0);

    // Timestamps
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());

    // Indexes
    table.index(['program_id']);
    table.index(['type']);
    table.index(['is_active']);
    table.index(['points_cost']);
  });
};

exports.down = function(knex) {
  return knex.schema.dropTableIfExists('loyalty_rewards');
};

