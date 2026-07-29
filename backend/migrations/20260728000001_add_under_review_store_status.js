/**
 * Ajoute le statut 'under_review' aux boutiques (candidatures vendeur en cours d'examen)
 */
exports.up = async function (knex) {
  await knex.raw('ALTER TABLE stores DROP CONSTRAINT IF EXISTS stores_status_check');
  await knex.raw(`
    ALTER TABLE stores ADD CONSTRAINT stores_status_check
    CHECK (status = ANY (ARRAY['pending'::text, 'under_review'::text, 'active'::text, 'suspended'::text, 'closed'::text]))
  `);
};

exports.down = async function (knex) {
  await knex('stores').where({ status: 'under_review' }).update({ status: 'pending' });
  await knex.raw('ALTER TABLE stores DROP CONSTRAINT IF EXISTS stores_status_check');
  await knex.raw(`
    ALTER TABLE stores ADD CONSTRAINT stores_status_check
    CHECK (status = ANY (ARRAY['pending'::text, 'active'::text, 'suspended'::text, 'closed'::text]))
  `);
};
