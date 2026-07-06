/**
 * Migration: Supprimer la valeur par défaut 'pending' du status des avis
 * et publier les avis existants
 */

exports.up = async function(knex) {
  // Supprimer la valeur par défaut de la colonne status avec SQL brut
  await knex.raw(`
    ALTER TABLE product_reviews 
    ALTER COLUMN status DROP DEFAULT
  `);
  
  // Publier tous les avis existants qui sont en 'pending'
  const updated = await knex('product_reviews')
    .where('status', 'pending')
    .update({ status: 'published' });
  
  console.log(`✅ Migration terminée : valeur par défaut supprimée et ${updated} avis publiés`);
};

exports.down = async function(knex) {
  // Remettre la valeur par défaut 'pending'
  await knex.raw(`
    ALTER TABLE product_reviews 
    ALTER COLUMN status SET DEFAULT 'pending'
  `);
};
