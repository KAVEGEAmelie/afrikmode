/**
 * Migration: Create vendor_payment_methods table
 * Description: Table pour stocker les méthodes de paiement des vendeurs pour les retraits
 * Date: 2025-11-09
 */

exports.up = function(knex) {
  return knex.schema.createTable('vendor_payment_methods', (table) => {
    // Primary key
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));

    // Vendor association
    table.uuid('vendor_id').notNullable();
    table.foreign('vendor_id').references('id').inTable('vendors').onDelete('CASCADE');

    // Payment method type
    table.enum('method_type', [
      'bank_account',
      'mobile_money',
      'paypal',
      'crypto_wallet',
      'other'
    ]).notNullable();

    // Method details (varies by type)
    table.string('account_name', 255).comment('Nom du compte');
    table.string('account_number', 100).comment('Numéro de compte');
    table.string('bank_name', 255).comment('Nom de la banque (pour bank_account)');
    table.string('bank_code', 50).comment('Code banque');
    table.string('mobile_number', 20).comment('Numéro mobile (pour mobile_money)');
    table.string('mobile_operator', 50).comment('Opérateur: tmoney, flooz, orange, mtn, moov');
    table.string('paypal_email', 255).comment('Email PayPal');
    table.string('wallet_address', 255).comment('Adresse wallet crypto');
    table.string('wallet_type', 50).comment('Type: bitcoin, ethereum, etc.');

    // Additional details (JSON for flexibility)
    table.json('additional_details').comment('Détails supplémentaires selon le type');

    // Verification
    table.boolean('is_verified').defaultTo(false);
    table.timestamp('verified_at').nullable();
    table.uuid('verified_by').nullable();
    table.foreign('verified_by').references('id').inTable('users');

    // Status
    table.enum('status', ['active', 'inactive', 'pending_verification']).defaultTo('pending_verification');
    table.boolean('is_default').defaultTo(false).comment('Méthode par défaut pour retraits');

    // Timestamps
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());

    // Indexes
    table.index(['vendor_id']);
    table.index(['method_type']);
    table.index(['status']);
    table.index(['is_default']);
  });
};

exports.down = function(knex) {
  return knex.schema.dropTableIfExists('vendor_payment_methods');
};

