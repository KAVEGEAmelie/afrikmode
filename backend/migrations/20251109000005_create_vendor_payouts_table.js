/**
 * Migration: Create vendor_payouts table
 * Description: Table pour gérer les demandes de retrait des vendeurs
 * Date: 2025-11-09
 */

exports.up = function(knex) {
  return knex.schema.createTable('vendor_payouts', (table) => {
    // Primary key
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));

    // Vendor association
    table.uuid('vendor_id').notNullable();
    table.foreign('vendor_id').references('id').inTable('vendors').onDelete('CASCADE');

    // Payout information
    table.decimal('amount', 12, 2).notNullable().comment('Montant du retrait');
    table.string('currency', 3).defaultTo('FCFA').comment('Devise');
    table.decimal('fee', 12, 2).defaultTo(0).comment('Frais de retrait');
    table.decimal('net_amount', 12, 2).notNullable().comment('Montant net après frais');

    // Payment method
    table.string('payment_method', 50).notNullable().comment('bank_transfer, mobile_money, etc.');
    table.json('payment_details').notNullable().comment('Détails: compte bancaire, numéro mobile money, etc.');

    // Status tracking
    table.enum('status', [
      'pending',
      'processing',
      'approved',
      'rejected',
      'completed',
      'failed',
      'cancelled'
    ]).defaultTo('pending');

    // Review information
    table.uuid('reviewed_by').nullable().comment('Admin qui a approuvé/rejeté');
    table.foreign('reviewed_by').references('id').inTable('users');
    table.timestamp('reviewed_at').nullable();
    table.text('rejection_reason').comment('Raison du rejet si applicable');
    table.text('admin_notes').comment('Notes internes admin');

    // Processing information
    table.string('transaction_reference').nullable().comment('Référence transaction externe');
    table.timestamp('processed_at').nullable().comment('Date de traitement effectif');
    table.timestamp('completed_at').nullable().comment('Date de complétion');

    // Request information
    table.text('request_notes').comment('Notes du vendeur sur la demande');
    table.timestamp('requested_at').defaultTo(knex.fn.now());

    // Timestamps
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());

    // Indexes
    table.index(['vendor_id']);
    table.index(['status']);
    table.index(['requested_at']);
    table.index(['reviewed_at']);
    table.index(['payment_method']);
  });
};

exports.down = function(knex) {
  return knex.schema.dropTableIfExists('vendor_payouts');
};

