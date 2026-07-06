/**
 * Migration: Create vendor_requests table
 * Description: Table pour stocker les candidatures de vendeurs
 * Date: 2025-11-09
 */

exports.up = function(knex) {
  return knex.schema.createTable('vendor_requests', (table) => {
    // Primary key
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));

    // User association
    table.uuid('user_id').notNullable();
    table.foreign('user_id').references('id').inTable('users').onDelete('CASCADE');

    // Business information
    table.string('business_name', 255).notNullable();
    table.text('business_description');
    table.enum('business_type', [
      'individual',
      'company',
      'cooperative',
      'association'
    ]).notNullable();
    table.string('tax_id', 100); // Numéro fiscal
    table.string('registration_number', 100); // Numéro d'enregistrement

    // Contact information
    table.string('email', 255).notNullable();
    table.string('phone', 20).notNullable();
    table.string('whatsapp', 20);
    table.string('website', 255);

    // Address
    table.string('country', 100).defaultTo('TG');
    table.string('city', 100).notNullable();
    table.text('address').notNullable();
    table.string('postal_code', 20);

    // Documents (JSON storage for flexibility)
    table.json('documents').comment('URLs des documents soumis: idCard, proofOfAddress, businessCertificate, etc.');

    // Status tracking
    table.enum('status', [
      'pending',
      'under_review',
      'approved',
      'rejected',
      'info_requested'
    ]).defaultTo('pending');

    // Review information
    table.uuid('reviewed_by').nullable();
    table.foreign('reviewed_by').references('id').inTable('users');
    table.timestamp('reviewed_at').nullable();
    table.text('rejection_reason');
    table.text('admin_notes');
    table.text('info_requested_message');

    // Additional information
    table.integer('employee_count'); // Nombre d'employés
    table.decimal('estimated_monthly_sales', 12, 2); // Ventes mensuelles estimées
    table.text('product_categories'); // Catégories de produits
    table.boolean('has_physical_store').defaultTo(false);
    table.text('experience_description'); // Expérience dans le domaine

    // Subscription preferences
    table.string('preferred_plan', 50).defaultTo('basic');

    // Timestamps
    table.timestamp('submitted_at').defaultTo(knex.fn.now());
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());

    // Indexes
    table.index(['user_id']);
    table.index(['status']);
    table.index(['business_name']);
    table.index(['submitted_at']);
    table.index(['reviewed_at']);
  });
};

exports.down = function(knex) {
  return knex.schema.dropTableIfExists('vendor_requests');
};
