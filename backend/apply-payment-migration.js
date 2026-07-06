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

async function applyMigration() {
  try {
    console.log('Checking existing constraint...');
    
    // Drop existing constraint if it exists
    try {
      await db.raw(`ALTER TABLE payments DROP CONSTRAINT IF EXISTS payments_payment_method_check`);
      console.log('✓ Dropped old constraint');
    } catch (err) {
      console.log('Note: Could not drop constraint (may not exist)');
    }
    
    // Add new constraint with mix_by_yas
    await db.raw(`
      ALTER TABLE payments 
      ADD CONSTRAINT payments_payment_method_check 
      CHECK (payment_method IN (
        'tmoney', 'flooz', 'mix_by_yas', 'moov_money',
        'orange_money', 'mtn_money', 'cash_on_delivery', 
        'bank_transfer', 'paypal', 'stripe', 'wave', 'other'
      ))
    `);
    console.log('✓ Added new constraint with mix_by_yas');
    
    // Verify
    const result = await db.raw(`
      SELECT pg_get_constraintdef(con.oid)
      FROM pg_constraint con
      WHERE con.conrelid = 'payments'::regclass 
      AND con.conname = 'payments_payment_method_check'
    `);
    
    if (result.rows.length > 0) {
      console.log('\nConstraint definition:');
      console.log(result.rows[0].pg_get_constraintdef);
    }
    
    console.log('\n✓ Migration applied successfully!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Migration failed:', err.message);
    process.exit(1);
  }
}

applyMigration();
