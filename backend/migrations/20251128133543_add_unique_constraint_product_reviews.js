/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.alterTable('product_reviews', (table) => {
    // Ajouter une contrainte unique sur product_id et customer_id
    // pour empêcher un utilisateur de créer plusieurs avis pour le même produit
    table.unique(['product_id', 'customer_id'], {
      indexName: 'product_reviews_product_customer_unique',
      deferrable: 'deferred'
    });
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.alterTable('product_reviews', (table) => {
    table.dropUnique(['product_id', 'customer_id'], 'product_reviews_product_customer_unique');
  });
};
