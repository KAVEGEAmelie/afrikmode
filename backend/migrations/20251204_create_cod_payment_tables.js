/**
 * Migration pour les tables de gestion des paiements à la livraison (COD)
 */

exports.up = async function(knex) {
  // Table des dettes COD des vendeurs
  await knex.schema.createTable('vendor_cod_debts', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('vendor_id').notNullable();
    table.uuid('order_id').notNullable();
    
    // Montants
    table.decimal('total_collected', 12, 2).notNullable(); // Montant total collecté
    table.decimal('platform_commission', 12, 2).notNullable(); // Commission due à la plateforme
    table.decimal('vendor_amount', 12, 2).notNullable(); // Montant pour le vendeur
    
    // Statut
    table.enum('status', ['pending', 'paid', 'overdue']).defaultTo('pending');
    
    // Dates
    table.timestamp('due_date').notNullable(); // Date limite de paiement
    table.timestamp('paid_at').nullable(); // Date de paiement effectif
    
    // Détails du paiement de la commission
    table.string('payment_method', 50).nullable(); // tmoney, flooz, bank_transfer
    table.string('payment_reference', 100).nullable(); // Référence du paiement
    table.text('payment_notes').nullable();
    
    table.timestamps(true, true);
    
    // Foreign keys
    table.foreign('vendor_id').references('users.id').onDelete('CASCADE');
    table.foreign('order_id').references('orders.id').onDelete('CASCADE');
    
    // Indexes
    table.index('vendor_id');
    table.index('order_id');
    table.index('status');
    table.index('due_date');
  });
  
  // Table historique des paiements de commissions
  await knex.schema.createTable('vendor_commission_payments', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('vendor_id').notNullable();
    table.uuid('debt_id').notNullable();
    table.uuid('order_id').notNullable();
    
    table.decimal('amount', 12, 2).notNullable();
    table.string('payment_method', 50).notNullable();
    table.string('payment_reference', 100).nullable();
    table.enum('status', ['pending', 'completed', 'failed']).defaultTo('completed');
    
    table.text('notes').nullable();
    table.timestamps(true, true);
    
    // Foreign keys
    table.foreign('vendor_id').references('users.id').onDelete('CASCADE');
    table.foreign('debt_id').references('vendor_cod_debts.id').onDelete('CASCADE');
    table.foreign('order_id').references('orders.id').onDelete('CASCADE');
    
    // Indexes
    table.index('vendor_id');
    table.index('debt_id');
    table.index('order_id');
  });
  
  // Ajouter des colonnes à la table orders pour COD
  await knex.schema.table('orders', (table) => {
    table.timestamp('cod_collected_at').nullable(); // Quand le vendeur a collecté le paiement
    table.uuid('cod_collected_by').nullable(); // Qui a enregistré la collecte
    table.decimal('cod_amount_collected', 12, 2).nullable(); // Montant collecté
    table.text('cod_collection_notes').nullable(); // Notes de collecte
    
    table.foreign('cod_collected_by').references('users.id').onDelete('SET NULL');
  });
};

exports.down = async function(knex) {
  // Supprimer les colonnes de la table orders
  await knex.schema.table('orders', (table) => {
    table.dropForeign('cod_collected_by');
    table.dropColumn('cod_collected_at');
    table.dropColumn('cod_collected_by');
    table.dropColumn('cod_amount_collected');
    table.dropColumn('cod_collection_notes');
  });
  
  // Supprimer les tables
  await knex.schema.dropTableIfExists('vendor_commission_payments');
  await knex.schema.dropTableIfExists('vendor_cod_debts');
};
