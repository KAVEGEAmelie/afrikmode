/**
 * Migration: Create product_variants table
 * Date: 2025-11-12
 * Description: Gestion complète des variantes de produits (couleurs, tailles, etc.)
 */

exports.up = function(knex) {
  return knex.schema.createTable('product_variants', (table) => {
    // Primary key
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));

    // Product association
    table.uuid('product_id').notNullable();
    table.foreign('product_id').references('id').inTable('products').onDelete('CASCADE');

    // Variant identification
    table.string('sku', 100).notNullable(); // SKU unique de la variante
    table.string('barcode', 100).nullable();
    table.string('name', 200).notNullable(); // Ex: "Rouge - Taille M"

    // Variant attributes
    table.string('color', 100).nullable(); // Couleur
    table.string('color_hex', 10).nullable(); // Code couleur hex (#FF0000)
    table.string('size', 50).nullable(); // Taille (XS, S, M, L, XL, etc.)
    table.string('material', 100).nullable(); // Matériau spécifique
    table.string('pattern', 100).nullable(); // Motif spécifique
    table.json('custom_attributes').nullable(); // Attributs personnalisés (longueur, largeur, etc.)

    // Pricing (peut être différent du produit principal)
    table.decimal('price', 12, 2).nullable(); // Si NULL, utilise le prix du produit
    table.decimal('compare_at_price', 12, 2).nullable();
    table.decimal('cost_price', 12, 2).nullable();

    // Inventory
    table.integer('stock_quantity').defaultTo(0);
    table.integer('reserved_quantity').defaultTo(0);
    table.integer('low_stock_threshold').defaultTo(5);
    table.boolean('track_inventory').defaultTo(true);
    table.boolean('allow_backorders').defaultTo(false);

    // Physical attributes (peuvent différer du produit principal)
    table.decimal('weight', 8, 2).nullable(); // Poids en grammes
    table.json('dimensions').nullable(); // Dimensions spécifiques
    table.json('shipping_dimensions').nullable();

    // Media
    table.json('images').nullable(); // Images spécifiques à cette variante
    table.string('primary_image').nullable();

    // Status
    table.enum('status', ['active', 'inactive', 'out_of_stock']).defaultTo('active');
    table.boolean('available').defaultTo(true); // Disponible à la vente

    // Ordering
    table.integer('position').defaultTo(0); // Position d'affichage

    // Analytics
    table.integer('sales_count').defaultTo(0);
    table.decimal('total_revenue', 15, 2).defaultTo(0);
    table.integer('views_count').defaultTo(0);

    // Timestamps
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at').nullable();
    table.uuid('created_by').nullable();
    table.uuid('updated_by').nullable();

    // Indexes
    table.index(['product_id', 'status']);
    table.index(['sku']);
    table.index(['stock_quantity']);
    table.index(['status']);
    table.index(['position']);
    table.index(['deleted_at']);

    // Unique constraint
    table.unique(['sku'], { indexName: 'product_variants_sku_unique' });
    table.unique(['product_id', 'color', 'size', 'deleted_at'], {
      indexName: 'product_variants_unique_combination'
    });
  });
};

exports.down = function(knex) {
  return knex.schema.dropTableIfExists('product_variants');
};
