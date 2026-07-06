/**
 * Migration pour créer les tables de gestion du paiement à la livraison
 */

exports.up = async function(knex) {
  // Table des obligations de paiement des vendeurs (pour cash on delivery)
  await knex.schema.createTable('vendor_payment_obligations', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('vendor_id').notNullable()
      .references('id').inTable('users').onDelete('CASCADE');
    table.uuid('order_id').notNullable()
      .references('id').inTable('orders').onDelete('CASCADE');
    
    table.decimal('total_collected', 10, 2).notNullable(); // Total collecté par le vendeur
    table.decimal('platform_share', 10, 2).notNullable(); // Part de la plateforme (commission)
    table.decimal('vendor_share', 10, 2).notNullable(); // Part du vendeur
    table.decimal('amount_to_remit', 10, 2).notNullable(); // Montant à reverser (commission)
    
    table.enum('status', ['pending', 'paid', 'overdue', 'cancelled'])
      .defaultTo('pending');
    
    table.timestamp('due_date').notNullable(); // Date limite de paiement
    table.timestamp('paid_at').nullable();
    table.timestamp('overdue_since').nullable();
    
    table.string('payment_method', 50).nullable(); // Comment le vendeur a payé
    table.string('payment_reference', 255).nullable();
    table.text('payment_proof').nullable(); // URL de la preuve de paiement
    
    table.timestamps(true, true);
    
    table.index('vendor_id');
    table.index('order_id');
    table.index('status');
    table.index('due_date');
  });
  
  // Table des revenus de la plateforme
  await knex.schema.createTable('platform_revenue_transactions', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    
    table.enum('source_type', ['commission', 'subscription', 'featured_listing', 'other'])
      .notNullable();
    table.uuid('source_id').nullable(); // ID de la source (order, etc.)
    table.uuid('vendor_id').nullable()
      .references('id').inTable('users').onDelete('SET NULL');
    
    table.decimal('amount', 10, 2).notNullable();
    table.string('currency', 10).defaultTo('FCFA');
    
    table.enum('transaction_type', [
      'commission_remittance', // Vendeur reverse commission
      'subscription_payment',
      'featured_listing_payment',
      'penalty',
      'other'
    ]).notNullable();
    
    table.enum('status', ['pending', 'completed', 'failed', 'refunded'])
      .defaultTo('completed');
    
    table.string('payment_method', 50).nullable();
    table.string('reference', 255).nullable();
    table.text('description').nullable();
    table.jsonb('metadata').nullable();
    
    table.timestamps(true, true);
    
    table.index('source_type');
    table.index('vendor_id');
    table.index('transaction_type');
    table.index('created_at');
  });
  
  // Ajouter des colonnes à la table orders pour le paiement cash
  await knex.schema.table('orders', (table) => {
    table.timestamp('payment_collected_at').nullable(); // Quand le vendeur a collecté le cash
    table.uuid('payment_collected_by').nullable()
      .references('id').inTable('users').onDelete('SET NULL'); // Vendeur qui a collecté
    table.text('cash_collection_notes').nullable(); // Notes sur la collecte
  });
};

exports.down = async function(knex) {
  // Supprimer les colonnes ajoutées à orders
  await knex.schema.table('orders', (table) => {
    table.dropColumn('payment_collected_at');
    table.dropColumn('payment_collected_by');
    table.dropColumn('cash_collection_notes');
  });
  
  // Supprimer les tables
  await knex.schema.dropTableIfExists('platform_revenue_transactions');
  await knex.schema.dropTableIfExists('vendor_payment_obligations');
};
