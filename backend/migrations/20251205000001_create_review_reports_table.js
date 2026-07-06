/**
 * Migration: Create review_reports table
 * Date: 2025-12-05
 */

exports.up = async function(knex) {
  // Table des signalements d'avis
  await knex.schema.createTable('review_reports', (table) => {
    // Primary key
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    
    // Relations
    table.uuid('review_id').notNullable();
    table.foreign('review_id').references('id').inTable('product_reviews').onDelete('CASCADE');
    
    table.uuid('reporter_id').notNullable();
    table.foreign('reporter_id').references('id').inTable('users');
    
    // Détails du signalement
    table.text('reason').notNullable();
    table.enum('status', ['pending', 'reviewed', 'resolved', 'dismissed']).defaultTo('pending');
    
    // Modération
    table.uuid('reviewed_by').nullable();
    table.foreign('reviewed_by').references('id').inTable('users');
    table.timestamp('reviewed_at').nullable();
    table.text('admin_notes').nullable();
    
    // Multi-tenant support
    table.uuid('tenant_id').nullable();
    
    // Timestamps
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    
    // Indexes
    table.index(['review_id']);
    table.index(['reporter_id']);
    table.index(['status']);
    table.index(['created_at']);
    table.index(['tenant_id']);
    
    // Un utilisateur ne peut signaler un avis qu'une seule fois
    table.unique(['review_id', 'reporter_id']);
  });

  // Ajouter la colonne report_count à la table product_reviews si elle n'existe pas
  const hasReportCount = await knex.schema.hasColumn('product_reviews', 'report_count');
  if (!hasReportCount) {
    await knex.schema.table('product_reviews', (table) => {
      table.integer('report_count').defaultTo(0).after('not_helpful_count');
    });
  }

  // Ajouter le statut 'flagged' si l'enum type existe
  try {
    await knex.raw(`
      DO $$
      BEGIN
        IF EXISTS (
          SELECT 1 FROM pg_type WHERE typname = 'product_reviews_status'
        ) AND NOT EXISTS (
          SELECT 1 FROM pg_enum e
          JOIN pg_type t ON e.enumtypid = t.oid
          WHERE t.typname = 'product_reviews_status' AND e.enumlabel = 'flagged'
        ) THEN
          ALTER TYPE product_reviews_status ADD VALUE 'flagged';
        END IF;
      END$$;
    `);
  } catch(e) {
    // Ignorer si le type n'existe pas
  }
};

exports.down = async function(knex) {
  // Supprimer la table review_reports
  await knex.schema.dropTableIfExists('review_reports');
  
  // Supprimer la colonne report_count
  const hasReportCount = await knex.schema.hasColumn('product_reviews', 'report_count');
  if (hasReportCount) {
    await knex.schema.table('product_reviews', (table) => {
      table.dropColumn('report_count');
    });
  }
};
