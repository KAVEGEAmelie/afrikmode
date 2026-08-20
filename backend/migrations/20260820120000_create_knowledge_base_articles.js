/**
 * Table des articles de la base de connaissances (support)
 */
exports.up = function (knex) {
  return knex.schema.createTable('knowledge_base_articles', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.string('title', 300).notNullable();
    table.string('slug', 350).notNullable().unique();
    table.string('category', 100).notNullable().defaultTo('general');
    table.text('excerpt');
    table.text('content').notNullable();
    table.json('tags');
    table.boolean('is_published').notNullable().defaultTo(false);
    table.integer('views_count').notNullable().defaultTo(0);
    table.integer('helpful_count').notNullable().defaultTo(0);
    table.integer('sort_order').notNullable().defaultTo(0);
    table.uuid('created_by').references('id').inTable('users');
    table.uuid('updated_by').references('id').inTable('users');
    table.timestamps(true, true);
    table.timestamp('deleted_at');

    table.index(['category']);
    table.index(['is_published']);
    table.index(['deleted_at']);
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('knowledge_base_articles');
};
