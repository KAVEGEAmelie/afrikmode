/**
 * Migration: Create conversations and messages tables
 * Description: Tables pour gérer les conversations et messages entre clients et vendeurs
 * Date: 2025-11-16
 */

exports.up = function(knex) {
  return knex.schema
    .createTable('conversations', (table) => {
      // Primary key
      table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));

      // Participants
      table.uuid('customer_id').notNullable();
      table.foreign('customer_id').references('id').inTable('users').onDelete('CASCADE');
      
      table.uuid('vendor_id').notNullable();
      table.foreign('vendor_id').references('id').inTable('users').onDelete('CASCADE');

      // Product reference (optional - conversation peut être liée à un produit)
      table.uuid('product_id').nullable();
      table.foreign('product_id').references('id').inTable('products').onDelete('SET NULL');

      // Status
      table.enum('status', ['active', 'closed', 'archived']).defaultTo('active');
      
      // Priority
      table.string('priority', 20).defaultTo('normal').comment('low, normal, high, urgent');
      
      // Tags for organization
      table.json('tags').defaultTo('[]');

      // Unread counts
      table.integer('customer_unread_count').defaultTo(0);
      table.integer('vendor_unread_count').defaultTo(0);

      // Last message info
      table.timestamp('last_message_at').nullable();
      table.text('last_message_preview').nullable();

      // Timestamps
      table.timestamp('created_at').defaultTo(knex.fn.now());
      table.timestamp('updated_at').defaultTo(knex.fn.now());

      // Indexes
      table.index(['customer_id']);
      table.index(['vendor_id']);
      table.index(['product_id']);
      table.index(['status']);
      table.index(['last_message_at']);
    })
    .createTable('messages', (table) => {
      // Primary key
      table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));

      // Conversation reference
      table.uuid('conversation_id').notNullable();
      table.foreign('conversation_id').references('id').inTable('conversations').onDelete('CASCADE');

      // Sender info
      table.uuid('sender_id').notNullable();
      table.foreign('sender_id').references('id').inTable('users').onDelete('CASCADE');
      table.enum('sender_type', ['customer', 'vendor']).notNullable();

      // Message content
      table.text('content').notNullable();

      // Read status
      table.boolean('is_read').defaultTo(false);
      table.timestamp('read_at').nullable();

      // Attachments (JSON array of file URLs)
      table.json('attachments').defaultTo('[]');

      // Message metadata
      table.json('metadata').defaultTo('{}');

      // Timestamps
      table.timestamp('created_at').defaultTo(knex.fn.now());
      table.timestamp('updated_at').defaultTo(knex.fn.now());
      table.timestamp('deleted_at').nullable();

      // Indexes
      table.index(['conversation_id']);
      table.index(['sender_id']);
      table.index(['sender_type']);
      table.index(['is_read']);
      table.index(['created_at']);
    });
};

exports.down = function(knex) {
  return knex.schema
    .dropTableIfExists('messages')
    .dropTableIfExists('conversations');
};



