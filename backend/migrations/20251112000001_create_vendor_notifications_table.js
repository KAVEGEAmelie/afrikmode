/**
 * Migration: Create vendor_notifications table
 * Date: 2025-11-12
 * Description: Système de notifications temps réel pour les vendeurs
 */

exports.up = function(knex) {
  return knex.schema.createTable('vendor_notifications', (table) => {
    // Primary key
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));

    // Vendor association
    table.uuid('vendor_id').notNullable();
    table.foreign('vendor_id').references('id').inTable('users').onDelete('CASCADE');

    // Store association (optionnel, pour filtrer par boutique)
    table.uuid('store_id').nullable();
    table.foreign('store_id').references('id').inTable('stores').onDelete('CASCADE');

    // Notification details
    table.string('type', 50).notNullable(); // order, product, payment, review, message, system, stock, performance
    table.string('title', 255).notNullable();
    table.text('message').notNullable();
    table.json('data').nullable(); // Données additionnelles (order_id, product_id, etc.)

    // Lien vers la ressource concernée
    table.string('resource_type', 50).nullable(); // order, product, payment, review, message
    table.uuid('resource_id').nullable(); // ID de la ressource
    table.string('action_url', 500).nullable(); // URL vers laquelle naviguer

    // Priorité et statut
    table.enum('priority', ['low', 'medium', 'high', 'urgent']).defaultTo('medium');
    table.enum('status', ['unread', 'read', 'archived']).defaultTo('unread');

    // Notification channels
    table.boolean('sent_push').defaultTo(false); // Envoyé en push notification
    table.boolean('sent_email').defaultTo(false); // Envoyé par email
    table.boolean('sent_sms').defaultTo(false); // Envoyé par SMS

    // Timestamps
    table.timestamp('read_at').nullable();
    table.timestamp('archived_at').nullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('expires_at').nullable(); // Pour les notifications temporaires

    // Indexes pour performance
    table.index(['vendor_id', 'status', 'created_at']); // Requêtes fréquentes
    table.index(['vendor_id', 'type']);
    table.index(['store_id']);
    table.index(['resource_type', 'resource_id']);
    table.index(['status', 'priority']);
    table.index(['created_at']);
    table.index(['expires_at']);
  });
};

exports.down = function(knex) {
  return knex.schema.dropTableIfExists('vendor_notifications');
};
