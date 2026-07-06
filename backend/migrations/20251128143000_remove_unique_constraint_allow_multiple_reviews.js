/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function(knex) {
  // Supprimer la contrainte unique pour permettre plusieurs avis par utilisateur sur le même produit
  await knex.raw(`
    ALTER TABLE product_reviews 
    DROP CONSTRAINT IF EXISTS product_reviews_product_customer_unique
  `);
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function(knex) {
  // Recréer la contrainte unique si rollback
  await knex.raw(`
    ALTER TABLE product_reviews 
    ADD CONSTRAINT product_reviews_product_customer_unique 
    UNIQUE (product_id, customer_id)
  `);
};
