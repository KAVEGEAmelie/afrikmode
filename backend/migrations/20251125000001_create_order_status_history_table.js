/**
 * Migration: Create order_status_history table
 * Date: 2025-11-25
 */

exports.up = function(knex) {
  return knex.schema.createTable('order_status_history', (table) => {
    // Primary key
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    
    // Foreign keys
    table.uuid('order_id').notNullable();
    table.foreign('order_id').references('id').inTable('orders').onDelete('CASCADE');
    
    table.uuid('changed_by').nullable();
    table.foreign('changed_by').references('id').inTable('users');
    
    // Status change information
    table.string('old_status', 50);
    table.string('new_status', 50).notNullable();
    table.text('notes'); // Raison du changement ou commentaires
    
    // Optional location/tracking info
    table.string('location', 255).nullable();
    table.decimal('latitude', 10, 8).nullable();
    table.decimal('longitude', 11, 8).nullable();
    
    // Metadata
    table.json('metadata').nullable(); // Données supplémentaires flexibles
    
    // Timestamps
    table.timestamp('created_at').defaultTo(knex.fn.now());
    
    // Indexes
    table.index(['order_id', 'created_at']);
    table.index(['new_status']);
    table.index(['changed_by']);
  });
};

exports.down = function(knex) {
  return knex.schema.dropTableIfExists('order_status_history');
};
