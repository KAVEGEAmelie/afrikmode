/**
 * Table vendor_carriers : transporteurs/livreurs enregistrés par chaque vendeur
 */
exports.up = async function (knex) {
  const exists = await knex.schema.hasTable('vendor_carriers');
  if (exists) return;

  await knex.schema.createTable('vendor_carriers', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.string('name', 120).notNullable();
    table.enu('type', ['company', 'personal']).notNullable().defaultTo('company');
    table.string('phone', 30);
    table.string('whatsapp', 30);
    table.string('email', 150);
    table.string('address', 255);
    table.string('tracking_url', 500);
    table.text('notes');
    table.boolean('is_active').notNullable().defaultTo(true);
    table.timestamps(true, true);
    table.timestamp('deleted_at').nullable();

    table.index(['user_id', 'is_active']);
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('vendor_carriers');
};
