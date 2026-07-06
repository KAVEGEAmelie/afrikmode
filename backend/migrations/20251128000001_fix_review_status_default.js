/**
 * Migration pour corriger le statut par défaut des avis
 * - Supprimer la valeur par défaut 'pending' de la colonne status
 * - Mettre à jour tous les avis existants à 'published'
 */

exports.up = async function(knex) {
  // Mettre à jour tous les avis existants en 'pending' vers 'published'
  await knex('product_reviews')
    .where('status', 'pending')
    .update({ status: 'published' });

  // Supprimer la valeur par défaut de la colonne status
  await knex.raw(`
    ALTER TABLE product_reviews 
    ALTER COLUMN status DROP DEFAULT
  `);

  console.log('✅ Valeur par défaut supprimée et avis existants mis à jour');
};

exports.down = async function(knex) {
  // Remettre la valeur par défaut 'pending'
  await knex.raw(`
    ALTER TABLE product_reviews 
    ALTER COLUMN status SET DEFAULT 'pending'
  `);
};
