/**
 * Migration pour le système de messagerie client-vendeur
 */

exports.up = async function(knex) {
  // Table des conversations (seulement si elle n'existe pas déjà)
  const hasConversations = await knex.schema.hasTable('conversations');
  if (!hasConversations) {
  await knex.schema.createTable('conversations', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('customer_id').notNullable();
    table.uuid('vendor_id').notNullable();
    table.uuid('order_id').nullable(); // Si la conversation concerne une commande spécifique
    table.uuid('product_id').nullable(); // Si la conversation concerne un produit
    
    // Statut de la conversation
    table.enum('status', ['active', 'closed', 'archived']).defaultTo('active');
    
    // Dernier message (dénormalisé pour performance)
    table.text('last_message').nullable();
    table.timestamp('last_message_at').nullable();
    table.uuid('last_message_by').nullable(); // user_id de l'auteur
    
    // Compteurs de messages non lus
    table.integer('unread_count_customer').defaultTo(0);
    table.integer('unread_count_vendor').defaultTo(0);
    
    table.timestamps(true, true);
    
    // Foreign keys
    table.foreign('customer_id').references('users.id').onDelete('CASCADE');
    table.foreign('vendor_id').references('users.id').onDelete('CASCADE');
    table.foreign('order_id').references('orders.id').onDelete('SET NULL');
    table.foreign('product_id').references('products.id').onDelete('SET NULL');
    table.foreign('last_message_by').references('users.id').onDelete('SET NULL');
    
    // Indexes
    table.index('customer_id');
    table.index('vendor_id');
    table.index('order_id');
    table.index('product_id');
    table.index('status');
    table.index('last_message_at');
    
    // Un client ne peut avoir qu'une seule conversation active avec un vendeur pour un ordre donné
    table.unique(['customer_id', 'vendor_id', 'order_id']);
  });
  } // fin if !hasConversations
  
  // Table des messages (seulement si elle n'existe pas)
  const hasMessages = await knex.schema.hasTable('messages');
  if (!hasMessages) {
  await knex.schema.createTable('messages', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('conversation_id').notNullable();
    table.uuid('sender_id').notNullable();
    table.enum('sender_type', ['customer', 'vendor', 'admin']).notNullable();
    
    // Contenu du message
    table.text('message').notNullable();
    table.json('attachments').nullable(); // URLs des pièces jointes
    
    // Type de message
    table.enum('type', ['text', 'image', 'order_update', 'system']).defaultTo('text');
    
    // Statut de lecture
    table.boolean('read_by_customer').defaultTo(false);
    table.boolean('read_by_vendor').defaultTo(false);
    table.timestamp('read_at').nullable();
    
    // Métadonnées
    table.json('metadata').nullable(); // Pour stocker des infos additionnelles
    
    table.timestamps(true, true);
    table.timestamp('deleted_at').nullable();
    
    // Foreign keys
    table.foreign('conversation_id').references('conversations.id').onDelete('CASCADE');
    table.foreign('sender_id').references('users.id').onDelete('CASCADE');
    
    // Indexes
    table.index('conversation_id');
    table.index('sender_id');
    table.index(['conversation_id', 'created_at']);
    table.index('created_at');
  });
  } // fin if !hasMessages
  
  // Table pour suivre qui est en train d'écrire (typing indicators)
  const hasTyping = await knex.schema.hasTable('conversation_typing');
  if (!hasTyping) {
  await knex.schema.createTable('conversation_typing', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('conversation_id').notNullable();
    table.uuid('user_id').notNullable();
    table.timestamp('last_typing_at').notNullable();
    
    table.foreign('conversation_id').references('conversations.id').onDelete('CASCADE');
    table.foreign('user_id').references('users.id').onDelete('CASCADE');
    
    table.index('conversation_id');
    table.unique(['conversation_id', 'user_id']);
  });
  } // fin if !hasTyping
};

exports.down = async function(knex) {
  await knex.schema.dropTableIfExists('conversation_typing');
  await knex.schema.dropTableIfExists('messages');
  await knex.schema.dropTableIfExists('conversations');
};
