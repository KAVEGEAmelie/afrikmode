/**
 * Migration: Durcissement du paiement
 * 1. Ajoute 'card' et 'mobile_money' aux méthodes de paiement autorisées (orders + payments)
 *    — le front envoie 'card' par défaut, la contrainte actuelle le refuse.
 * 2. Rend provider_transaction_id unique (idempotence des webhooks FedaPay :
 *    un même webhook reçu deux fois ne peut pas créer deux encaissements).
 */

exports.up = async function(knex) {
  // 1. Contrainte orders.payment_method : ajouter card + mobile_money
  await knex.raw(`
    ALTER TABLE orders
    DROP CONSTRAINT IF EXISTS orders_payment_method_check;
  `);
  await knex.raw(`
    ALTER TABLE orders
    ADD CONSTRAINT orders_payment_method_check
    CHECK (payment_method IN (
      'tmoney', 'flooz', 'mix_by_yas', 'moov_money', 'mobile_money',
      'orange_money', 'mtn_money', 'cash_on_delivery',
      'bank_transfer', 'card', 'paypal', 'stripe', 'wave', 'other'
    ));
  `);

  // 2. Contrainte payments.payment_method : ajouter card + mobile_money
  await knex.raw(`
    ALTER TABLE payments
    DROP CONSTRAINT IF EXISTS payments_payment_method_check;
  `);
  await knex.raw(`
    ALTER TABLE payments
    ADD CONSTRAINT payments_payment_method_check
    CHECK (payment_method IN (
      'tmoney', 'flooz', 'mix_by_yas', 'moov_money', 'mobile_money',
      'orange_money', 'mtn_money', 'cash_on_delivery',
      'bank_transfer', 'card', 'paypal', 'stripe', 'wave', 'other'
    ));
  `);

  // 3. Idempotence : un provider_transaction_id ne peut exister qu'une fois
  await knex.raw(`
    CREATE UNIQUE INDEX IF NOT EXISTS payments_provider_transaction_id_unique
    ON payments (provider_transaction_id)
    WHERE provider_transaction_id IS NOT NULL;
  `);
};

exports.down = async function(knex) {
  await knex.raw(`
    DROP INDEX IF EXISTS payments_provider_transaction_id_unique;
  `);

  await knex.raw(`
    ALTER TABLE orders
    DROP CONSTRAINT IF EXISTS orders_payment_method_check;
  `);
  await knex.raw(`
    ALTER TABLE orders
    ADD CONSTRAINT orders_payment_method_check
    CHECK (payment_method IN (
      'tmoney', 'flooz', 'orange_money', 'mtn_money',
      'cash_on_delivery', 'bank_transfer', 'paypal', 'stripe'
    ));
  `);

  await knex.raw(`
    ALTER TABLE payments
    DROP CONSTRAINT IF EXISTS payments_payment_method_check;
  `);
  await knex.raw(`
    ALTER TABLE payments
    ADD CONSTRAINT payments_payment_method_check
    CHECK (payment_method IN (
      'tmoney', 'flooz', 'mix_by_yas', 'moov_money',
      'orange_money', 'mtn_money', 'cash_on_delivery',
      'bank_transfer', 'paypal', 'stripe', 'wave', 'other'
    ));
  `);
};
