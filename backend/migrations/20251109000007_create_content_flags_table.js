/**
 * Migration: Create content_flags table
 * Description: Table pour gérer les signalements de contenu (produits, avis, etc.)
 * Date: 2025-11-09
 */

exports.up = function(knex) {
  return knex.schema.createTable('content_flags', (table) => {
    // Primary key
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));

    // Content being flagged
    table.enum('content_type', [
      'product',
      'review',
      'store',
      'user',
      'comment',
      'message',
      'other'
    ]).notNullable();

    table.uuid('content_id').notNullable().comment('ID du contenu signalé');
    table.string('content_reference', 255).comment('Référence additionnelle (slug, etc.)');

    // Reporter information
    table.uuid('reported_by').notNullable();
    table.foreign('reported_by').references('id').inTable('users').onDelete('CASCADE');

    // Flag reason
    table.enum('reason', [
      'spam',
      'inappropriate',
      'fraud',
      'copyright',
      'misinformation',
      'harassment',
      'fake',
      'other'
    ]).notNullable();

    table.text('description').notNullable().comment('Description détaillée du signalement');
    table.json('evidence').comment('Preuves (screenshots, liens, etc.)');

    // Status tracking
    table.enum('status', [
      'pending',
      'under_review',
      'resolved',
      'dismissed',
      'escalated'
    ]).defaultTo('pending');

    // Review information
    table.uuid('reviewed_by').nullable().comment('Admin qui a traité');
    table.foreign('reviewed_by').references('id').inTable('users');
    table.timestamp('reviewed_at').nullable();
    table.text('review_notes').comment('Notes de l\'admin');
    table.enum('resolution_action', [
      'no_action',
      'content_removed',
      'content_edited',
      'user_warned',
      'user_suspended',
      'user_banned',
      'other'
    ]).nullable();

    // Priority
    table.enum('priority', ['low', 'medium', 'high', 'urgent']).defaultTo('medium');

    // Timestamps
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());

    // Indexes
    table.index(['content_type', 'content_id']);
    table.index(['reported_by']);
    table.index(['status']);
    table.index(['priority']);
    table.index(['reviewed_at']);
  });
};

exports.down = function(knex) {
  return knex.schema.dropTableIfExists('content_flags');
};

