/**
 * Migration: Create vendors table
 * Description: Table pour les profils de vendeurs approuvés
 * Date: 2025-11-09
 */

exports.up = function(knex) {
  return knex.schema.createTable('vendors', (table) => {
    // Primary key
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));

    // User and store associations
    table.uuid('user_id').notNullable().unique();
    table.foreign('user_id').references('id').inTable('users').onDelete('CASCADE');

    table.uuid('store_id').nullable().unique();
    table.foreign('store_id').references('id').inTable('stores').onDelete('SET NULL');

    table.uuid('vendor_request_id').nullable();
    table.foreign('vendor_request_id').references('id').inTable('vendor_requests');

    // Business information
    table.string('business_name', 255).notNullable();
    table.enum('business_type', [
      'individual',
      'company',
      'cooperative',
      'association'
    ]).notNullable();
    table.string('tax_id', 100);
    table.string('registration_number', 100);

    // Status
    table.enum('status', [
      'active',
      'inactive',
      'suspended',
      'banned',
      'pending_closure'
    ]).defaultTo('active');

    // Verification
    table.boolean('is_verified').defaultTo(false);
    table.timestamp('verified_at').nullable();
    table.uuid('verified_by').nullable();
    table.foreign('verified_by').references('id').inTable('users');

    // Subscription and billing
    table.enum('subscription_plan', [
      'free',
      'basic',
      'premium',
      'enterprise'
    ]).defaultTo('free');
    table.timestamp('subscription_expires_at').nullable();
    table.decimal('commission_rate', 5, 2).defaultTo(10.00).comment('% de commission plateforme');

    // Performance metrics
    table.decimal('total_sales', 12, 2).defaultTo(0);
    table.integer('total_orders').defaultTo(0);
    table.integer('total_products').defaultTo(0);
    table.integer('total_customers').defaultTo(0);
    table.decimal('average_rating', 3, 2).defaultTo(0);
    table.integer('total_reviews').defaultTo(0);

    // Financial information
    table.decimal('current_balance', 12, 2).defaultTo(0).comment('Solde disponible pour retrait');
    table.decimal('pending_balance', 12, 2).defaultTo(0).comment('Revenus en attente de validation');
    table.decimal('total_withdrawn', 12, 2).defaultTo(0).comment('Total retiré');

    // Payout information
    table.string('payout_method', 50).comment('mobile_money, bank_transfer, etc.');
    table.json('payout_details').comment('Coordonnées de paiement (numéro, IBAN, etc.)');
    table.integer('payout_frequency_days').defaultTo(7).comment('Fréquence de paiement en jours');

    // Sanctions tracking
    table.integer('warnings_count').defaultTo(0);
    table.integer('suspensions_count').defaultTo(0);
    table.timestamp('last_warning_at').nullable();
    table.timestamp('suspended_until').nullable();
    table.text('suspension_reason');

    // Approval information
    table.uuid('approved_by').nullable();
    table.foreign('approved_by').references('id').inTable('users');
    table.timestamp('approved_at').nullable();

    // Additional settings
    table.boolean('auto_approve_products').defaultTo(false);
    table.boolean('notifications_enabled').defaultTo(true);
    table.json('notification_preferences');

    // Timestamps
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.timestamp('last_active_at').nullable();

    // Indexes
    table.index(['user_id']);
    table.index(['store_id']);
    table.index(['status']);
    table.index(['is_verified']);
    table.index(['subscription_plan']);
    table.index(['approved_at']);
  });
};

exports.down = function(knex) {
  return knex.schema.dropTableIfExists('vendors');
};
