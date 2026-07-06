/**
 * Migration: Create shipping_rates table
 * Description: Table pour définir les tarifs de livraison par zone
 * Date: 2025-11-09
 */

exports.up = function(knex) {
  return knex.schema.createTable('shipping_rates', (table) => {
    // Primary key
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));

    // Zone association
    table.uuid('zone_id').notNullable();
    table.foreign('zone_id').references('id').inTable('shipping_zones').onDelete('CASCADE');

    // Store association (optional - si tarif spécifique à une boutique)
    table.uuid('store_id').nullable();
    table.foreign('store_id').references('id').inTable('stores').onDelete('CASCADE');

    // Shipping method
    table.string('name', 255).notNullable().comment('Nom: Standard, Express, etc.');
    table.text('description').comment('Description de la méthode');

    // Pricing
    table.decimal('base_price', 10, 2).notNullable().defaultTo(0).comment('Prix de base');
    table.decimal('price_per_kg', 10, 2).defaultTo(0).comment('Prix par kg supplémentaire');
    table.decimal('price_per_km', 10, 2).defaultTo(0).comment('Prix par km (si applicable)');
    table.decimal('free_shipping_threshold', 10, 2).nullable().comment('Seuil pour livraison gratuite');

    // Weight and dimensions limits
    table.decimal('max_weight_kg', 10, 2).nullable().comment('Poids maximum en kg');
    table.decimal('max_dimensions_cm', 10, 2).nullable().comment('Dimensions maximum (cm)');

    // Delivery time
    table.integer('estimated_days_min').nullable().comment('Jours minimum de livraison');
    table.integer('estimated_days_max').nullable().comment('Jours maximum de livraison');

    // Status
    table.boolean('is_active').defaultTo(true);
    table.integer('sort_order').defaultTo(0);

    // Timestamps
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());

    // Indexes
    table.index(['zone_id']);
    table.index(['store_id']);
    table.index(['is_active']);
  });
};

exports.down = function(knex) {
  return knex.schema.dropTableIfExists('shipping_rates');
};

