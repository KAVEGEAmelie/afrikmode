/**
 * Migration: Add documents column to stores table
 * Date: 2025-11-13
 * Description: Ajoute une colonne JSON pour stocker les URLs des documents de candidature
 */

exports.up = function(knex) {
  return knex.schema.table('stores', (table) => {
    table.json('documents').nullable().comment('URLs des documents de candidature: idCard, proofOfAddress, businessCertificate');
  });
};

exports.down = function(knex) {
  return knex.schema.table('stores', (table) => {
    table.dropColumn('documents');
  });
};

