/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function(knex) {
  // Supprimer l'ancienne contrainte DEFERRABLE
  await knex.raw(`
    ALTER TABLE product_reviews 
    DROP CONSTRAINT IF EXISTS product_reviews_product_customer_unique
  `);
  
  // Créer la nouvelle contrainte NOT DEFERRABLE
  await knex.raw(`
    ALTER TABLE product_reviews 
    ADD CONSTRAINT product_reviews_product_customer_unique 
    UNIQUE (product_id, customer_id)
  `);
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function(knex) {
  // Supprimer la contrainte NOT DEFERRABLE
  await knex.raw(`
    ALTER TABLE product_reviews 
    DROP CONSTRAINT IF EXISTS product_reviews_product_customer_unique
  `);
  
  // Recréer l'ancienne contrainte DEFERRABLE
  await knex.raw(`
    ALTER TABLE product_reviews 
    ADD CONSTRAINT product_reviews_product_customer_unique 
    UNIQUE (product_id, customer_id) DEFERRABLE INITIALLY DEFERRED
  `);
};
