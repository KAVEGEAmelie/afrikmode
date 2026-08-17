/**
 * Ajoute les statuts intermédiaires 'in_transit' et 'out_for_delivery'
 * à la contrainte CHECK sur orders.status.
 */
exports.up = async function (knex) {
  await knex.raw('ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_status_check');
  await knex.raw(`
    ALTER TABLE orders ADD CONSTRAINT orders_status_check
    CHECK (status = ANY (ARRAY[
      'pending'::text, 'paid'::text, 'confirmed'::text, 'processing'::text,
      'shipped'::text, 'in_transit'::text, 'out_for_delivery'::text,
      'delivered'::text, 'cancelled'::text, 'refunded'::text, 'returned'::text
    ]))
  `);
};

exports.down = async function (knex) {
  await knex.raw('ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_status_check');
  await knex.raw(`
    ALTER TABLE orders ADD CONSTRAINT orders_status_check
    CHECK (status = ANY (ARRAY[
      'pending'::text, 'paid'::text, 'confirmed'::text, 'processing'::text,
      'shipped'::text, 'delivered'::text, 'cancelled'::text,
      'refunded'::text, 'returned'::text
    ]))
  `);
};
