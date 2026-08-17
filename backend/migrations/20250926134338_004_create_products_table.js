/**
 * Migration : création de la table des produits
 */

exports.up = function(knex) {
    return knex.schema.createTable('products', (table) => {
      table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));

      table.string('name', 300).notNullable();
      table.string('slug', 300).notNullable();
      table.text('description');
      table.text('short_description');
      table.string('sku', 100).nullable();
      table.string('barcode', 100).nullable();

      table.uuid('store_id').notNullable();
      table.foreign('store_id').references('id').inTable('stores');

      table.uuid('category_id').notNullable();
      table.foreign('category_id').references('id').inTable('categories');

      table.decimal('price', 12, 2).notNullable();
      table.decimal('compare_at_price', 12, 2).nullable();
      table.decimal('cost_price', 12, 2).nullable();
      table.string('currency', 5).defaultTo('FCFA');

      table.string('fabric_type', 100);
      table.string('fabric_origin', 100);
      table.json('cultural_significance');
      table.string('care_instructions');

      table.json('dimensions');
      table.decimal('weight', 8, 2);
      table.json('colors_available');
      table.json('sizes_available');
      table.json('materials');

      table.integer('stock_quantity').defaultTo(0);
      table.integer('reserved_quantity').defaultTo(0);
      table.integer('low_stock_threshold').defaultTo(5);
      table.boolean('track_inventory').defaultTo(true);
      table.boolean('allow_backorders').defaultTo(false);

      table.enum('status', ['draft', 'active', 'inactive', 'out_of_stock']).defaultTo('draft');
      table.boolean('featured').defaultTo(false);
      table.boolean('customizable').defaultTo(false);

      table.json('images');
      table.json('videos');
      table.string('primary_image');

      table.boolean('requires_shipping').defaultTo(true);
      table.decimal('shipping_weight', 8, 2);
      table.json('shipping_dimensions');
      table.boolean('fragile').defaultTo(false);

      table.string('meta_title');
      table.text('meta_description');
      table.json('meta_keywords');

      table.json('translations');

      table.integer('views_count').defaultTo(0);
      table.integer('sales_count').defaultTo(0);
      table.decimal('total_revenue', 15, 2).defaultTo(0);
      table.decimal('average_rating', 3, 2).defaultTo(0);
      table.integer('reviews_count').defaultTo(0);
      table.integer('wishlist_count').defaultTo(0);

      table.string('artisan_name', 200);
      table.text('artisan_story');
      table.string('artisan_location', 100);

      table.json('attributes');
      table.json('variants');

      table.json('seasons');
      table.json('occasions');
      table.json('tags');

      table.uuid('tenant_id').nullable();

      table.timestamp('created_at').defaultTo(knex.fn.now());
      table.timestamp('updated_at').defaultTo(knex.fn.now());
      table.timestamp('deleted_at').nullable();
      table.uuid('created_by').nullable();
      table.uuid('updated_by').nullable();
      table.uuid('deleted_by').nullable();

      table.index(['store_id']);
      table.index(['category_id']);
      table.index(['slug']);
      table.index(['sku']);
      table.index(['status']);
      table.index(['featured']);
      table.index(['price']);
      table.index(['stock_quantity']);
      table.index(['tenant_id']);
      table.index(['fabric_type']);
      table.index(['created_at']);
      table.index(['deleted_at']);

      table.unique(['slug', 'store_id']);
      table.unique(['sku', 'store_id'], { indexName: 'products_sku_store_unique' });
    })
    .then(() => {
      return knex.raw(`
        CREATE INDEX products_search_idx ON products
        USING gin(to_tsvector('english', coalesce(name,'') || ' ' || coalesce(description,'')))
      `);
    });
};

exports.down = function(knex) {
  return knex.schema.dropTableIfExists('products');
};