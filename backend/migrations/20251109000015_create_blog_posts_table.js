/**
 * Migration: Create blog_posts table
 * Description: Table pour les articles de blog
 * Date: 2025-11-09
 */

exports.up = function(knex) {
  return knex.schema.createTable('blog_posts', (table) => {
    // Primary key
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));

    // Post information
    table.string('title', 255).notNullable();
    table.string('slug', 255).notNullable().unique();
    table.text('excerpt').comment('Extrait/description courte');
    table.text('content').notNullable().comment('Contenu complet (HTML/Markdown)');
    table.text('content_text').comment('Version texte pure (pour recherche)');

    // Media
    table.string('featured_image', 500).comment('Image mise en avant');
    table.json('images').comment('Images additionnelles (JSON array)');

    // Author
    table.uuid('author_id').notNullable();
    table.foreign('author_id').references('id').inTable('users').onDelete('CASCADE');

    // Categories and tags
    table.string('category', 100).comment('Catégorie principale');
    table.json('tags').comment('Tags (JSON array)');

    // SEO
    table.string('meta_title', 255).comment('Titre SEO');
    table.text('meta_description').comment('Description SEO');
    table.json('meta_keywords').comment('Mots-clés SEO (JSON array)');

    // Status
    table.enum('status', ['draft', 'published', 'archived', 'deleted']).defaultTo('draft');
    table.timestamp('published_at').nullable();
    table.timestamp('scheduled_at').nullable().comment('Date de publication programmée');

    // Statistics
    table.integer('views_count').defaultTo(0);
    table.integer('likes_count').defaultTo(0);
    table.integer('comments_count').defaultTo(0);
    table.integer('shares_count').defaultTo(0);

    // Settings
    table.boolean('is_featured').defaultTo(false);
    table.boolean('allow_comments').defaultTo(true);
    table.integer('reading_time_minutes').nullable().comment('Temps de lecture estimé');

    // Timestamps
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at').nullable();

    // Indexes
    table.index(['slug']);
    table.index(['author_id']);
    table.index(['status']);
    table.index(['published_at']);
    table.index(['is_featured']);
    table.index(['category']);
  });
};

exports.down = function(knex) {
  return knex.schema.dropTableIfExists('blog_posts');
};

