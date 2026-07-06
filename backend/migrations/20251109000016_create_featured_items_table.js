/**
 * Migration: Create featured_items table
 * Description: Table pour gérer les items mis en avant (produits, catégories, etc.)
 * Date: 2025-11-09
 */

exports.up = function(knex) {
  return knex.schema.createTable('featured_items', (table) => {
    // Primary key
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));

    // Item information
    table.enum('item_type', [
      'product',
      'category',
      'store',
      'collection',
      'banner',
      'other'
    ]).notNullable();

    table.uuid('item_id').notNullable().comment('ID de l\'item mis en avant');
    table.string('item_reference', 255).comment('Référence additionnelle (slug, etc.)');

    // Display information
    table.string('title', 255).comment('Titre personnalisé (si différent de l\'item)');
    table.text('description').comment('Description personnalisée');
    table.string('image_url', 500).comment('Image personnalisée');
    table.string('link_url', 500).comment('Lien personnalisé');

    // Position and ordering
    table.string('section', 100).comment('Section: homepage, category_page, etc.');
    table.integer('position').defaultTo(0).comment('Position dans la section');
    table.integer('sort_order').defaultTo(0);

    // Scheduling
    table.timestamp('start_date').nullable().comment('Date de début d\'affichage');
    table.timestamp('end_date').nullable().comment('Date de fin d\'affichage');

    // Status
    table.boolean('is_active').defaultTo(true);
    table.integer('click_count').defaultTo(0).comment('Nombre de clics');
    table.integer('view_count').defaultTo(0).comment('Nombre de vues');

    // Created by
    table.uuid('created_by').nullable();
    table.foreign('created_by').references('id').inTable('users');

    // Timestamps
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());

    // Indexes
    table.index(['item_type', 'item_id']);
    table.index(['section']);
    table.index(['is_active']);
    table.index(['start_date', 'end_date']);
  });
};

exports.down = function(knex) {
  return knex.schema.dropTableIfExists('featured_items');
};

