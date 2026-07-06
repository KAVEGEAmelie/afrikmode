/**
 * Migration: Create vendor_sanctions table
 * Description: Table pour gérer warnings, suspensions et bans des vendeurs
 * Date: 2025-11-09
 */

exports.up = function(knex) {
  return knex.schema.createTable('vendor_sanctions', (table) => {
    // Primary key
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));

    // Vendor association
    table.uuid('vendor_id').notNullable();
    table.foreign('vendor_id').references('id').inTable('vendors').onDelete('CASCADE');

    // Sanction type
    table.enum('type', [
      'warning',
      'suspension',
      'ban',
      'unbanned'
    ]).notNullable();

    // Severity (1 = minor, 5 = critical)
    table.integer('severity').notNullable().defaultTo(1).comment('1-5');

    // Reason and details
    table.string('reason_category', 100).comment('fraud, policy_violation, poor_service, etc.');
    table.text('reason').notNullable();
    table.text('details'); // Détails supplémentaires
    table.json('evidence').comment('URLs de preuves (screenshots, logs, etc.)');

    // Duration (for suspensions)
    table.integer('duration_days').comment('Durée en jours pour suspension');
    table.timestamp('effective_from').defaultTo(knex.fn.now());
    table.timestamp('effective_until').nullable();

    // Status tracking
    table.enum('status', [
      'active',
      'lifted',
      'expired',
      'appealed'
    ]).defaultTo('active');

    // Issued by (Admin qui a émis la sanction)
    table.uuid('issued_by').notNullable();
    table.foreign('issued_by').references('id').inTable('users');

    // Resolution
    table.timestamp('lifted_at').nullable();
    table.uuid('lifted_by').nullable();
    table.foreign('lifted_by').references('id').inTable('users');
    table.text('lift_reason');

    // Appeal process
    table.boolean('appeal_submitted').defaultTo(false);
    table.timestamp('appeal_submitted_at').nullable();
    table.text('appeal_message');
    table.enum('appeal_status', [
      'pending',
      'accepted',
      'rejected'
    ]).nullable();
    table.timestamp('appeal_resolved_at').nullable();
    table.uuid('appeal_resolved_by').nullable();
    table.foreign('appeal_resolved_by').references('id').inTable('users');
    table.text('appeal_resolution_message');

    // Impact on vendor
    table.boolean('products_hidden').defaultTo(false).comment('Produits cachés pendant la sanction');
    table.boolean('orders_blocked').defaultTo(false).comment('Commandes bloquées');
    table.boolean('withdrawals_blocked').defaultTo(false).comment('Retraits bloqués');

    // Notification tracking
    table.boolean('vendor_notified').defaultTo(false);
    table.timestamp('vendor_notified_at').nullable();
    table.boolean('email_sent').defaultTo(false);

    // Related entities
    table.uuid('related_order_id').nullable();
    table.foreign('related_order_id').references('id').inTable('orders');
    table.uuid('related_product_id').nullable();
    table.foreign('related_product_id').references('id').inTable('products');
    table.uuid('related_review_id').nullable();

    // Timestamps
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());

    // Indexes
    table.index(['vendor_id']);
    table.index(['type']);
    table.index(['status']);
    table.index(['severity']);
    table.index(['effective_from']);
    table.index(['effective_until']);
    table.index(['issued_by']);
    table.index(['appeal_status']);
  });
};

exports.down = function(knex) {
  return knex.schema.dropTableIfExists('vendor_sanctions');
};
