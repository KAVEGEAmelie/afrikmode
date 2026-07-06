/**
 * Migration: Create banners table
 * Description: Table pour gérer les bannières publicitaires de la homepage
 * Date: 2025-11-09
 */

exports.up = function(knex) {
  return knex.schema.createTable('banners', (table) => {
    // Primary key
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));

    // Banner information
    table.string('name', 255).notNullable().comment('Nom de la bannière');
    table.text('description').comment('Description');
    table.string('title', 255).comment('Titre affiché');
    table.text('subtitle').comment('Sous-titre');
    table.text('button_text', 50).comment('Texte du bouton CTA');
    table.string('button_link', 500).comment('Lien du bouton');

    // Media
    table.string('image_url', 500).notNullable().comment('URL de l\'image');
    table.string('mobile_image_url', 500).comment('Image pour mobile');
    table.string('tablet_image_url', 500).comment('Image pour tablette');

    // Position
    table.enum('position', [
      'hero',
      'top',
      'middle',
      'bottom',
      'sidebar',
      'footer'
    ]).notNullable().defaultTo('hero');

    table.integer('sort_order').defaultTo(0);

    // Targeting
    table.json('target_audience').comment('Audience cible (JSON: roles, segments, etc.)');
    table.json('display_rules').comment('Règles d\'affichage (JSON)');

    // Scheduling
    table.timestamp('start_date').nullable();
    table.timestamp('end_date').nullable();
    table.json('display_schedule').comment('Horaires d\'affichage (JSON)');

    // Status
    table.boolean('is_active').defaultTo(true);
    table.integer('click_count').defaultTo(0);
    table.integer('view_count').defaultTo(0);
    table.decimal('ctr', 5, 2).defaultTo(0).comment('Click-through rate');

    // Created by
    table.uuid('created_by').nullable();
    table.foreign('created_by').references('id').inTable('users');

    // Timestamps
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());

    // Indexes
    table.index(['position']);
    table.index(['is_active']);
    table.index(['start_date', 'end_date']);
  });
};

exports.down = function(knex) {
  return knex.schema.dropTableIfExists('banners');
};

