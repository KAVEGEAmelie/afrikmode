/**
 * Migration: Add delivery confirmation fields to orders table
 * Date: 2024-12-06
 * Purpose: Support customer delivery confirmation and automatic vendor payouts
 */

exports.up = function(knex) {
  return knex.schema.table('orders', (table) => {
    // Delivery confirmation fields
    table.timestamp('delivered_at').nullable().comment('Date de livraison effective');
    table.timestamp('confirmed_at').nullable().comment('Date de confirmation client');
    table.uuid('confirmed_by').nullable().comment('ID du client qui a confirmé');
    table.text('delivery_confirmation_notes').nullable().comment('Notes de confirmation');
    table.boolean('auto_confirmed').defaultTo(false).comment('Confirmation automatique après délai');
    
    // Payout tracking
    table.boolean('payout_processed').defaultTo(false).comment('Paiement vendeur traité');
    table.timestamp('payout_processed_at').nullable().comment('Date traitement paiement vendeur');
    table.decimal('vendor_payout_amount', 12, 2).nullable().comment('Montant versé au vendeur (90%)');
    table.decimal('platform_commission', 12, 2).nullable().comment('Commission plateforme (10%)');
    
    // Add foreign key for confirmed_by
    table.foreign('confirmed_by').references('id').inTable('users').onDelete('SET NULL');
    
    // Add index for query performance
    table.index(['confirmed_at']);
    table.index(['payout_processed']);
    table.index(['delivered_at']);
  });
};

exports.down = function(knex) {
  return knex.schema.table('orders', (table) => {
    table.dropForeign(['confirmed_by']);
    table.dropColumn('delivered_at');
    table.dropColumn('confirmed_at');
    table.dropColumn('confirmed_by');
    table.dropColumn('delivery_confirmation_notes');
    table.dropColumn('auto_confirmed');
    table.dropColumn('payout_processed');
    table.dropColumn('payout_processed_at');
    table.dropColumn('vendor_payout_amount');
    table.dropColumn('platform_commission');
  });
};
