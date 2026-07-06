/**
 * Migration: Create payment_config table
 * Description: Table pour la configuration des méthodes de paiement
 * Date: 2025-11-09
 */

exports.up = function(knex) {
  return knex.schema.createTable('payment_config', (table) => {
    // Primary key
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));

    // Payment method
    table.string('payment_method', 50).notNullable().unique().comment('tmoney, flooz, orange_money, stripe, paypal, etc.');
    table.string('name', 255).notNullable().comment('Nom affiché');
    table.text('description').comment('Description');

    // Configuration
    table.json('config').notNullable().comment('Configuration (API keys, secrets, etc.) - JSON encrypted');
    table.json('settings').comment('Paramètres additionnels (JSON)');

    // Status
    table.boolean('is_enabled').defaultTo(false);
    table.boolean('is_test_mode').defaultTo(true).comment('Mode test activé');
    table.decimal('transaction_fee_percentage', 5, 2).defaultTo(0).comment('Frais de transaction (%)');
    table.decimal('transaction_fee_fixed', 10, 2).defaultTo(0).comment('Frais fixes');

    // Limits
    table.decimal('min_amount', 10, 2).defaultTo(0).comment('Montant minimum');
    table.decimal('max_amount', 12, 2).nullable().comment('Montant maximum (null = illimité)');

    // Countries and currencies
    table.json('supported_countries').comment('Pays supportés (JSON array)');
    table.json('supported_currencies').comment('Devises supportées (JSON array)');

    // Display
    table.string('icon_url', 500).comment('URL de l\'icône');
    table.integer('sort_order').defaultTo(0);

    // Timestamps
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());

    // Indexes
    table.index(['payment_method']);
    table.index(['is_enabled']);
  });
};

exports.down = function(knex) {
  return knex.schema.dropTableIfExists('payment_config');
};

