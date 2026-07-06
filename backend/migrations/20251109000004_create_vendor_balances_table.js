/**
 * Migration: Create vendor_balances table
 * Description: Table pour gérer les soldes et comptes financiers des vendeurs
 * Date: 2025-11-09
 */

exports.up = function(knex) {
  return knex.schema.createTable('vendor_balances', (table) => {
    // Primary key
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));

    // Vendor association
    table.uuid('vendor_id').notNullable().unique();
    table.foreign('vendor_id').references('id').inTable('vendors').onDelete('CASCADE');

    // Balance information
    table.decimal('available_balance', 12, 2).defaultTo(0).comment('Solde disponible pour retrait');
    table.decimal('pending_balance', 12, 2).defaultTo(0).comment('Solde en attente (commandes non livrées)');
    table.decimal('total_earnings', 12, 2).defaultTo(0).comment('Total des revenus depuis le début');
    table.decimal('total_withdrawn', 12, 2).defaultTo(0).comment('Total retiré');
    table.decimal('total_commission_paid', 12, 2).defaultTo(0).comment('Total commissions payées à la plateforme');

    // Currency
    table.string('currency', 3).defaultTo('FCFA').comment('Devise du compte');

    // Payment information
    table.string('payment_method', 50).comment('Méthode de paiement préférée');
    table.json('payment_details').comment('Détails de paiement (compte bancaire, mobile money, etc.)');

    // Status
    table.enum('status', ['active', 'frozen', 'suspended']).defaultTo('active');
    table.text('freeze_reason').comment('Raison du gel du compte');

    // Last transaction tracking
    table.timestamp('last_transaction_at').nullable();
    table.decimal('last_transaction_amount', 12, 2).nullable();

    // Timestamps
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());

    // Indexes
    table.index(['vendor_id']);
    table.index(['status']);
    table.index(['currency']);
  });
};

exports.down = function(knex) {
  return knex.schema.dropTableIfExists('vendor_balances');
};

