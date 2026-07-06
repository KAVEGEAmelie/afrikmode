const knex = require('knex');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, 'config.env') });

const db = knex({
  client: 'pg',
  connection: {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  }
});

async function inspectConstraints() {
  try {
    const result = await db.raw(`
      SELECT con.conname, pg_get_constraintdef(con.oid)
      FROM pg_constraint con
      WHERE con.conrelid = 'payments'::regclass AND con.contype = 'c'
    `);
    console.log('CHECK Constraints:');
    console.log(result.rows);
    process.exit(0);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

inspectConstraints();
