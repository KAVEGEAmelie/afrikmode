/**
 * Migration pour créer la table vendor_applications
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.createTable('vendor_applications', (table) => {
    table.increments('id').primary();
    table.uuid('user_id').notNullable();
    table.foreign('user_id').references('users.id').onDelete('CASCADE');

    // Informations boutique
    table.string('store_name', 255).notNullable();
    table.text('store_description');
    table.string('business_type', 50).defaultTo('individual'); // individual, company
    table.json('category_ids'); // Catégories demandées
    
    // Informations légales/contact
    table.string('siret', 50);
    table.string('phone', 20).notNullable();
    table.string('address', 500);
    table.string('city', 100);
    table.string('postal_code', 20);
    table.string('country', 2).defaultTo('CI');

    // Statut candidature
    table.enum('status', ['pending', 'approved', 'rejected']).defaultTo('pending');
    
    // Dates
    table.timestamp('submitted_at').defaultTo(knex.fn.now());
    table.timestamp('approved_at');
    table.timestamp('rejected_at');

    // Administrateur ayant traité
    table.uuid('approved_by');
    table.foreign('approved_by').references('users.id').onDelete('SET NULL');
    table.uuid('rejected_by');
    table.foreign('rejected_by').references('users.id').onDelete('SET NULL');

    // Raison/notes
    table.text('rejection_reason');
    table.text('admin_notes');

    // Index pour performance
    table.index('user_id');
    table.index('status');
    table.index('submitted_at');
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.dropTableIfExists('vendor_applications');
};
