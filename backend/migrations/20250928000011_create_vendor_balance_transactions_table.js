/**
 * Migration: Create vendor_balance_transactions table
 * Description: Table pour enregistrer toutes les transactions financières des vendeurs
 * Date: 2025-01-20
 */

exports.up = function(knex) {
  return knex.schema.createTable('vendor_balance_transactions', (table) => {
    // Primary key
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));

    // Vendor association
    table.uuid('vendor_id').notNullable();
    table.foreign('vendor_id').references('id').inTable('users').onDelete('CASCADE');

    // Transaction details
    table.string('transaction_type', 50).notNullable().comment('Type: order_payment, pending_to_available, payout, refund, etc.');
    table.decimal('amount', 12, 2).notNullable().comment('Montant de la transaction');
    table.decimal('balance_after', 12, 2).notNullable().comment('Solde après la transaction');
    table.string('currency', 10).defaultTo('FCFA').comment('Devise');

    // Reference to related entity
    table.string('reference_type', 50).nullable().comment('Type: order, payout, refund, etc.');
    table.uuid('reference_id').nullable().comment('ID de l\'entité référencée');

    // Transaction metadata
    table.text('description').nullable().comment('Description de la transaction');
    table.string('status', 20).defaultTo('pending').comment('Status: pending, completed, failed, cancelled');
    table.jsonb('metadata').nullable().comment('Métadonnées supplémentaires');

    // Timestamps
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.timestamp('processed_at').nullable().comment('Date de traitement');

    // Indexes
    table.index(['vendor_id']);
    table.index(['transaction_type']);
    table.index(['status']);
    table.index(['reference_type', 'reference_id']);
    table.index(['created_at']);
    table.index(['vendor_id', 'transaction_type']);
  });
};

exports.down = function(knex) {
  return knex.schema.dropTableIfExists('vendor_balance_transactions');
};



