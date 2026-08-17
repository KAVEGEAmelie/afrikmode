/**
 * Migration : création de la table des commandes
 */

exports.up = function(knex) {
    return knex.schema.createTable('orders', (table) => {
      table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));

      table.string('order_number', 50).notNullable().unique();

      table.uuid('customer_id').notNullable();
      table.foreign('customer_id').references('id').inTable('users');

      table.uuid('store_id').nullable();
      table.foreign('store_id').references('id').inTable('stores');

      table.enum('status', [
        'pending',
        'paid',
        'confirmed',
        'processing',
        'shipped',
        'delivered',
        'cancelled',
        'refunded',
        'returned'
      ]).defaultTo('pending');

      table.decimal('subtotal', 12, 2).notNullable();
      table.decimal('shipping_cost', 12, 2).defaultTo(0);
      table.decimal('tax_amount', 12, 2).defaultTo(0);
      table.decimal('discount_amount', 12, 2).defaultTo(0);
      table.decimal('total_amount', 12, 2).notNullable();
      table.string('currency', 5).defaultTo('FCFA');

      table.string('coupon_code', 50).nullable();
      table.decimal('coupon_discount', 12, 2).defaultTo(0);

      table.json('delivery_address');
      table.json('billing_address');
      table.string('delivery_method', 100);
      table.string('delivery_notes');
      table.timestamp('estimated_delivery_date').nullable();
      table.timestamp('actual_delivery_date').nullable();

      table.string('customer_phone', 20);
      table.string('customer_email', 255);
      table.string('customer_name', 200);

      table.string('tracking_number', 100).nullable();
      table.string('tracking_url').nullable();
      table.string('carrier', 100).nullable();

      table.enum('payment_method', [
        'tmoney',
        'flooz',
        'orange_money',
        'mtn_money',
        'cash_on_delivery',
        'bank_transfer',
        'paypal',
        'stripe'
      ]);
      table.enum('payment_status', [
        'pending',
        'paid',
        'failed',
        'refunded',
        'partially_refunded'
      ]).defaultTo('pending');
      table.timestamp('payment_date').nullable();
      table.string('payment_reference', 255).nullable();
      table.text('payment_notes').nullable();

      table.text('customer_notes');
      table.text('admin_notes');

      table.string('language', 5).defaultTo('fr');

      table.enum('source', ['web', 'mobile', 'admin', 'import']).defaultTo('web');

      table.uuid('tenant_id').nullable();

      table.timestamp('created_at').defaultTo(knex.fn.now());
      table.timestamp('updated_at').defaultTo(knex.fn.now());
      table.timestamp('deleted_at').nullable();
      table.uuid('created_by').nullable();
      table.uuid('updated_by').nullable();
      table.uuid('deleted_by').nullable();

      table.index(['customer_id']);
      table.index(['store_id']);
      table.index(['order_number']);
      table.index(['status']);
      table.index(['payment_status']);
      table.index(['payment_method']);
      table.index(['tracking_number']);
      table.index(['tenant_id']);
      table.index(['created_at']);
      table.index(['deleted_at']);
    });
  };

  exports.down = function(knex) {
    return knex.schema.dropTableIfExists('orders');
  };