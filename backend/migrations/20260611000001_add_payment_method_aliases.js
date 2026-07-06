/**
 * Migration: Add payment method aliases (mix_by_yas)
 * Adds mix_by_yas as an alias for tmoney in the payment_method CHECK constraint
 */

exports.up = function(knex) {
  // Drop existing payment_method CHECK constraint and add new one with mix_by_yas
  return knex.raw(`
    ALTER TABLE payments 
    DROP CONSTRAINT IF EXISTS payments_payment_method_check;
  `)
  .then(() => {
    return knex.raw(`
      ALTER TABLE payments 
      ADD CONSTRAINT payments_payment_method_check 
      CHECK (payment_method IN (
        'tmoney', 'flooz', 'mix_by_yas', 'moov_money',
        'orange_money', 'mtn_money', 'cash_on_delivery', 
        'bank_transfer', 'paypal', 'stripe', 'wave', 'other'
      ));
    `);
  });
};

exports.down = function(knex) {
  // Rollback to original constraint
  return knex.raw(`
    ALTER TABLE payments 
    DROP CONSTRAINT IF EXISTS payments_payment_method_check;
  `)
  .then(() => {
    return knex.raw(`
      ALTER TABLE payments 
      ADD CONSTRAINT payments_payment_method_check 
      CHECK (payment_method IN (
        'tmoney', 'flooz', 'orange_money', 'mtn_money', 
        'moov_money', 'cash_on_delivery', 'bank_transfer', 
        'paypal', 'stripe', 'wave', 'other'
      ));
    `);
  });
};
