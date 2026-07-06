/**
 * Migration: Create stock_movements table
 * Description: Table pour tracer tous les mouvements de stock (audit trail)
 * Date: 2025-11-09
 */

exports.up = function(knex) {
  return knex.schema.createTable('stock_movements', (table) => {
    // Primary key
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));

    // Product association
    table.uuid('product_id').notNullable();
    table.foreign('product_id').references('id').inTable('products').onDelete('CASCADE');

    // Variant association (if applicable)
    table.uuid('variant_id').nullable();
    table.string('variant_sku', 100).nullable().comment('SKU de la variante');

    // Movement information
    table.enum('movement_type', [
      'sale',
      'purchase',
      'adjustment',
      'return',
      'damage',
      'theft',
      'transfer',
      'initial_stock',
      'other'
    ]).notNullable();

    table.integer('quantity_change').notNullable().comment('Changement de quantité (+ ou -)');
    table.integer('quantity_before').notNullable().comment('Quantité avant le mouvement');
    table.integer('quantity_after').notNullable().comment('Quantité après le mouvement');

    // Reference information
    table.uuid('reference_id').nullable().comment('ID de référence (order_id, purchase_id, etc.)');
    table.string('reference_type', 50).nullable().comment('Type: order, purchase, adjustment, etc.');

    // Reason and notes
    table.text('reason').comment('Raison du mouvement');
    table.text('notes').comment('Notes additionnelles');

    // User who made the movement
    table.uuid('created_by').nullable();
    table.foreign('created_by').references('id').inTable('users');

    // Timestamps
    table.timestamp('created_at').defaultTo(knex.fn.now());

    // Indexes
    table.index(['product_id']);
    table.index(['variant_id']);
    table.index(['movement_type']);
    table.index(['reference_type', 'reference_id']);
    table.index(['created_at']);
  });
};

exports.down = function(knex) {
  return knex.schema.dropTableIfExists('stock_movements');
};

