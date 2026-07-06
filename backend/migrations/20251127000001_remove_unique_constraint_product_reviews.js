/**
 * Migration pour supprimer la contrainte unique sur product_reviews
 * Permet aux utilisateurs de laisser plusieurs avis sur un même produit
 */

exports.up = async function(knex) {
  // Supprimer la contrainte unique si elle existe
  await knex.schema.alterTable('product_reviews', (table) => {
    table.dropUnique(['product_id', 'customer_id'], 'product_reviews_product_id_customer_id_unique');
  });

  console.log('✅ Contrainte unique supprimée - Les utilisateurs peuvent maintenant laisser plusieurs avis sur un produit');
};

exports.down = async function(knex) {
  // Restaurer la contrainte unique si on fait un rollback
  await knex.schema.alterTable('product_reviews', (table) => {
    table.unique(['product_id', 'customer_id'], 'product_reviews_product_id_customer_id_unique');
  });

  console.log('✅ Contrainte unique restaurée');
};
