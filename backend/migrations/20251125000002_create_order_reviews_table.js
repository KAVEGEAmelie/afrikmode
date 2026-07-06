/**
 * Migration: Update order_reviews table structure
 * Date: 2025-11-25
 * Note: Migrates from old structure to new structure with better moderation and metadata support
 */

exports.up = async function(knex) {
  await knex.schema.alterTable('order_reviews', (table) => {
    // Rename existing rating columns to match new naming convention
    // delivery_speed_rating -> delivery_rating
    // product_quality_rating -> quality_rating
    // customer_service_rating -> service_rating
  });

  // Rename columns (Knex doesn't have a direct rename, so we use raw SQL)
  await knex.raw('ALTER TABLE order_reviews RENAME COLUMN product_quality_rating TO quality_rating');
  await knex.raw('ALTER TABLE order_reviews RENAME COLUMN delivery_speed_rating TO delivery_rating');
  await knex.raw('ALTER TABLE order_reviews RENAME COLUMN customer_service_rating TO service_rating');

  await knex.schema.alterTable('order_reviews', (table) => {
    // Add new moderation columns
    table.text('status').defaultTo('published');
    table.text('rejection_reason').nullable();

    // Add metadata columns
    table.boolean('is_verified_purchase').defaultTo(true);
    table.json('metadata').nullable();

    // Add soft delete
    table.timestamp('deleted_at').nullable();

    // Drop obsolete columns
    table.dropColumn('packaging_rating');
    table.dropColumn('would_recommend');
    table.dropColumn('tenant_id');

    // Add new indexes
    table.index(['status']);
  });

  // Convert status to proper enum type
  await knex.raw("ALTER TABLE order_reviews DROP COLUMN status");
  await knex.raw("ALTER TABLE order_reviews ADD COLUMN status text CHECK (status IN ('pending', 'published', 'rejected')) DEFAULT 'published'");
};

exports.down = async function(knex) {
  // Revert status to text first
  await knex.raw('ALTER TABLE order_reviews DROP COLUMN status');

  await knex.schema.alterTable('order_reviews', (table) => {
    // Remove new columns
    table.dropColumn('rejection_reason');
    table.dropColumn('is_verified_purchase');
    table.dropColumn('metadata');
    table.dropColumn('deleted_at');

    // Restore old columns
    table.integer('packaging_rating').nullable();
    table.boolean('would_recommend').defaultTo(true);
    table.uuid('tenant_id').nullable();
  });

  // Rename columns back
  await knex.raw('ALTER TABLE order_reviews RENAME COLUMN quality_rating TO product_quality_rating');
  await knex.raw('ALTER TABLE order_reviews RENAME COLUMN delivery_rating TO delivery_speed_rating');
  await knex.raw('ALTER TABLE order_reviews RENAME COLUMN service_rating TO customer_service_rating');
};
