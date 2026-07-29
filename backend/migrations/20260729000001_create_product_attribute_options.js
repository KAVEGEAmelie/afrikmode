/**
 * Table des options d'attributs produits (tissu, genre, âge, saison, occasion)
 * Les vendeurs peuvent ajouter leurs propres options qui sont conservées pour tous.
 */

const DEFAULT_OPTIONS = {
  fabric_type: [
    { value: 'wax', label: 'Wax' },
    { value: 'bazin', label: 'Bazin' },
    { value: 'ankara', label: 'Ankara' },
    { value: 'kente', label: 'Kente' },
    { value: 'bogolan', label: 'Bogolan (Mud Cloth)' },
    { value: 'aso-oke', label: 'Aso-Oke' },
    { value: 'shweshwe', label: 'Shweshwe' },
    { value: 'kitenge', label: 'Kitenge' },
    { value: 'dashiki', label: 'Dashiki' },
    { value: 'coton', label: 'Coton' },
    { value: 'soie', label: 'Soie' },
    { value: 'lin', label: 'Lin' },
    { value: 'satin', label: 'Satin' },
    { value: 'dentelle', label: 'Dentelle' },
    { value: 'autre', label: 'Autre' }
  ],
  gender_target: [
    { value: 'unisexe', label: 'Unisexe' },
    { value: 'femme', label: 'Femme' },
    { value: 'homme', label: 'Homme' },
    { value: 'fille', label: 'Fille' },
    { value: 'garcon', label: 'Garçon' }
  ],
  age_group: [
    { value: 'adulte', label: 'Adulte' },
    { value: 'adolescent', label: 'Adolescent' },
    { value: 'enfant', label: 'Enfant' },
    { value: 'bebe', label: 'Bébé' }
  ],
  season: [
    { value: 'toute_saison', label: 'Toute saison' },
    { value: 'ete', label: 'Été' },
    { value: 'hiver', label: 'Hiver' },
    { value: 'printemps', label: 'Printemps' },
    { value: 'automne', label: 'Automne' }
  ],
  occasion: [
    { value: 'quotidien', label: 'Quotidien' },
    { value: 'travail', label: 'Travail' },
    { value: 'ceremonie', label: 'Cérémonie' },
    { value: 'mariage', label: 'Mariage' },
    { value: 'fete', label: 'Fête' },
    { value: 'traditionnel', label: 'Événement traditionnel' },
    { value: 'sportif', label: 'Sportif' }
  ]
};

exports.up = async function (knex) {
  const exists = await knex.schema.hasTable('product_attribute_options');
  if (!exists) {
    await knex.schema.createTable('product_attribute_options', (table) => {
      table.increments('id').primary();
      table.string('attribute', 50).notNullable();
      table.string('value', 100).notNullable();
      table.string('label', 100).notNullable();
      table.timestamps(true, true);
      table.unique(['attribute', 'value']);
    });
  }

  // Insérer les options par défaut (idempotent)
  for (const [attribute, options] of Object.entries(DEFAULT_OPTIONS)) {
    for (const opt of options) {
      const existing = await knex('product_attribute_options')
        .where({ attribute, value: opt.value })
        .first();
      if (!existing) {
        await knex('product_attribute_options').insert({
          attribute,
          value: opt.value,
          label: opt.label
        });
      }
    }
  }
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists('product_attribute_options');
};
