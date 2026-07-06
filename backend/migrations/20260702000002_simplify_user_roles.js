/**
 * Simplification des rôles : suppression de super_admin et manager.
 * Rôles conservés : customer, vendor, admin.
 * Les utilisateurs super_admin/manager existants deviennent admin.
 */
exports.up = async function(knex) {
  await knex('users')
    .whereIn('role', ['super_admin', 'manager'])
    .update({ role: 'admin' });

  await knex.raw('ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check');
  await knex.raw(`ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role = ANY (ARRAY['customer'::text, 'vendor'::text, 'admin'::text]))`);
};

exports.down = async function(knex) {
  await knex.raw('ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check');
  await knex.raw(`ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role = ANY (ARRAY['customer'::text, 'vendor'::text, 'admin'::text, 'super_admin'::text, 'manager'::text]))`);
};
