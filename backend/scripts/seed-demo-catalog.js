// Script : associe les vraies images du dossier uploads/products aux produits
// et crée des produits dans chaque catégorie principale.
// Usage : node scripts/seed-demo-catalog.js
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const db = require('knex')(require('../knexfile').development);

const UP = p => `/uploads/products/${p}`;

// Boutiques
const FATOU = '00000000-1111-1111-1111-111111111111';
const KOFFI = '00000000-2222-2222-2222-222222222222';
const ELEG  = '00000000-3333-3333-3333-333333333333';
const DEMO  = '00000000-4444-4444-4444-444444444444';

// Copies d'images depuis uploads/categories vers uploads/products
const COPIES = [
  ['categories/default.jpg',     'products/sandales-perlees-1.jpg'],
  ['categories/accessoires.jpg', 'products/boucles-wax-1.jpg'],
  ['categories/chemises.jpg',    'products/chemise-mannequin-1.jpg'],
  ['categories/femmes.jpg',      'products/robe-sirene-1.jpg'],
  ['categories/pantalons.jpg',   'products/pantalon-fleuri-1.jpg'],
  ['categories/tissus.jpg',      'products/pagne-bigrade-1.jpg'],
];

// Mise à jour des 8 produits seedés (images réelles + corrections)
const UPDATES = [
  { slug: 'robe-wax-elegante-akwaba', images: ['24474454-38b6-4c50-85bb-e298d56fb5a8.jpg','4c4d12e6-d875-4a37-9f39-5e34b531707e.jpg','7ad85377-5d94-4d20-92af-1fe633772ff2.jpg','ffdd66f2-f663-4055-b239-7f24fe8fca70.jpg'] },
  { slug: 'ensemble-complet-sankofa', images: ['07363c28-a562-48ca-ac3f-1778d735d463.jpeg','15948c22-05fd-436b-9c18-5a2d1049c7a7.jpeg','3801d3a3-95bc-429d-aae5-5aaf32518ffe.jpeg','fa5a1587-45e3-435f-bd03-377ad7f5980f.jpeg'] },
  { slug: 'caftan-soiree-royalty', images: ['2fdf6983-4e42-4e28-b849-5ba35751bb23.jpeg','305ebf91-4285-441a-a4c3-6092b1438d95.jpeg','c5d4b419-ae20-495e-9dd3-c3c54b05a953.jpeg','d7f9efe8-a8cc-4276-876b-c5d3b254869b.jpeg'] },
  { slug: 'dashiki-moderne-ubuntu', images: ['28c91ac6-208d-47cb-b662-9fcc0a6776b2.jpeg'] },
  { slug: 'tissu-kente-authentique', rename: 'Tissu Wax Bleu Royal « XO »', newSlug: 'tissu-wax-bleu-royal-xo', catSlug: 'tissus-wax',
    images: ['6f6f4508-86bb-47dd-8a6e-75b82c349702.jpeg'],
    desc: 'Tissu wax premium bleu royal au motif « XO », 6 yards. Idéal pour robes, ensembles et chemises sur mesure.' },
  { slug: 'bogolan-terre-de-mali', rename: 'Pagne Wax « Big Grade » Noir & Blanc', newSlug: 'pagne-wax-big-grade-noir-blanc', catSlug: 'tissus-wax',
    images: ['pagne-bigrade-1.jpg'],
    desc: 'Pagne wax « Big Grade » à motifs géométriques noir et blanc, 6 yards. Qualité supérieure pour toutes vos créations.' },
  { slug: 'collier-perles-afrique', images: ['695f18fb-3804-48c1-ac96-0df19eca9ece.jpg','d48a9963-d5ae-4b8f-a769-481da84b7f19.jpg'] },
  { slug: 'agbada-ceremonie-dignite', images: ['87312cca-12e5-47d1-ab6f-a7f59e7cc3f7.jpeg'] },
];

// Nouveaux produits — [nom, slug, sku, catSlug, storeId, prix, prixBarré|null, featured, images[], description]
const NEW_PRODUCTS = [
  // ============ FEMMES ============
  ['Boubou Émeraude', 'boubou-emeraude', 'AFR-ROB-010', 'boubous-caftans', FATOU, 45000, 55000, true,
    ['12bfebaa-45b1-40be-bb44-2adaab6fa936.jpeg','d839cdc1-d216-433b-bba9-37d261b15012.jpeg'],
    'Boubou ample vert émeraude à motifs noirs, coupe fluide et élégante. Confort absolu pour toutes les occasions.'],
  ['Robe Longue « Nuit d\'Ivoire »', 'robe-nuit-divoire', 'AFR-ROB-011', 'robes', FATOU, 38500, null, false,
    ['442f960f-47a1-453f-aa99-eed49465331a.jpeg','7dbb6cb3-ec4d-480c-89f5-7435b5a68d55.jpeg'],
    'Robe longue évasée en wax noir et blanc, manches volantées. Élégance intemporelle au quotidien.'],
  ['Robe Maxi « Soleil de Lomé »', 'robe-soleil-de-lome', 'AFR-ROB-012', 'robes', FATOU, 42000, 49900, true,
    ['5cb0b2d8-ac78-4f78-86ba-49649d3ebf3e.jpeg','8f0e39c9-59cc-4099-b935-7c8190b18ec6.jpeg'],
    'Robe maxi en wax rouge et noir, silhouette affirmée. Une pièce forte de la collection.'],
  ['Robe Wax « Savane »', 'robe-wax-savane', 'AFR-ROB-013', 'robes', ELEG, 36000, null, false,
    ['619357f6-a31b-4c44-82e1-11e8ffe87ea8.jpeg'],
    'Robe longue aux tons bruns de la savane, coupe droite et raffinée, avec son sac assorti.'],
  ['Robe « Terre Cuite »', 'robe-terre-cuite', 'AFR-ROB-014', 'robes', ELEG, 39500, null, false,
    ['64acbe2d-6660-4145-b2da-fd9fd4b7ac34.jpeg'],
    'Robe longue dégradé orange et brun, motifs traditionnels. Chaleur et élégance réunies.'],
  ['Robe « Minuit Étoilé »', 'robe-minuit-etoile', 'AFR-ROB-015', 'robes', FATOU, 37500, 45000, false,
    ['65b5a2bc-1440-4e74-9856-5d922c6fcbf1.jpeg','9e485423-703e-4c50-a69d-b180988ead33.jpeg'],
    'Robe longue noire à motifs clairs, fluide et féminine, accompagnée de son sac à main.'],
  ['Robe Wax « Azur »', 'robe-wax-azur', 'AFR-ROB-016', 'robes', ELEG, 40000, null, true,
    ['73a528d9-2970-4143-a67a-ee0af86fd98f.jpeg','9174c8e9-ca1e-4c91-bbe8-d100904eeee3.jpeg'],
    'Robe longue sans manches en wax bleu azur. Fraîcheur et distinction pour vos journées ensoleillées.'],
  ['Robe « Élégance de Kara »', 'robe-elegance-kara', 'AFR-ROB-017', 'robes', ELEG, 41500, null, false,
    ['3a56816b-faae-460d-99aa-15f42c0a7955.jpeg'],
    'Robe longue à motifs noir et blanc, manches courtes élégantes, portée avec sac assorti.'],
  ['Robe Courte « Fesso »', 'robe-courte-fesso', 'AFR-ROB-018', 'robes', FATOU, 28000, 35000, false,
    ['9c576d28-5daa-4f66-b4e9-54c318ba65c0.jpeg'],
    'Robe courte en wax rouge et noir, coupe ajustée et moderne. Parfaite pour vos sorties.'],
  ['Robe Volantée « Cannelle »', 'robe-volantee-cannelle', 'AFR-ROB-019', 'robes', FATOU, 43000, null, false,
    ['c99dc154-d7a1-41b4-9da9-caec200745c6.jpeg'],
    'Robe longue cannelle à épaules volantées, motifs traditionnels revisités.'],
  ['Tenue de Cérémonie « Corail Royal »', 'tenue-ceremonie-corail-royal', 'AFR-ROB-020', 'robes', ELEG, 85000, 99000, true,
    ['3887f3dd-bb6f-486f-a2ab-d9bf8b04109a.jpg','489e2a5e-f57e-400a-a7c5-e878c4ac1e87.jpg','ff8de4a8-fe87-4edd-b9a1-3b026ba58c25.jpg'],
    'Tenue de cérémonie traditionnelle rouge avec parure de perles de corail. La majesté du mariage traditionnel.'],
  ['Robe Sirène « Ama »', 'robe-sirene-ama', 'AFR-ROB-021', 'robes', FATOU, 47000, null, false,
    ['robe-sirene-1.jpg'],
    'Robe sirène à volants spectaculaires en wax, pour marquer les grandes occasions.'],
  ['Pantalon Wax Fleuri « Flora »', 'pantalon-wax-fleuri-flora', 'AFR-PAN-001', 'vetements-femmes', FATOU, 22000, null, false,
    ['pantalon-fleuri-1.jpg'],
    'Pantalon large fleuri, taille haute confortable. Patron et finition soignés.'],
  // ============ HOMMES ============
  ['Complet Wax « Sahel »', 'complet-wax-sahel', 'AFR-HOM-010', 'complets-traditionnels', ELEG, 55000, null, true,
    ['29001e98-1c2b-4c6a-9b97-87663d854506.jpeg'],
    'Complet homme en wax brodé rouge et bleu : tunique et pantalon assortis. Prestance garantie.'],
  ['Chemise Wax « Kilimandjaro »', 'chemise-wax-kilimandjaro', 'AFR-HOM-011', 'dashiki', ELEG, 25000, 30000, false,
    ['87f21adc-6038-42de-8061-158005cc4ee7.jpeg'],
    'Chemise en wax aux motifs géométriques bruns et orange. Style affirmé au quotidien.'],
  ['Chemise « Bande Kente »', 'chemise-bande-kente', 'AFR-HOM-012', 'dashiki', ELEG, 27500, null, false,
    ['bfdbafdf-22d6-4fcd-8951-332f0fbbc442.jpeg'],
    'Chemise noire rehaussée d\'une bande kente tissée. L\'alliance du sobre et du traditionnel.'],
  ['Chemise Défilé « Rose Wax »', 'chemise-defile-rose-wax', 'AFR-HOM-013', 'dashiki', ELEG, 29000, null, false,
    ['e489ccfe-d8cb-48eb-8d85-c47c2b14120d.jpeg'],
    'Chemise rose à empiècements wax, vue sur les podiums. Pour l\'homme moderne et audacieux.'],
  ['Chemise Wax Classique « Atelier »', 'chemise-wax-classique-atelier', 'AFR-HOM-014', 'dashiki', ELEG, 24000, null, false,
    ['chemise-mannequin-1.jpg'],
    'Chemise en wax coupe classique, cousue main dans notre atelier. Un basique indispensable.'],
  ['Ensemble Couple « Keilan »', 'ensemble-couple-keilan', 'AFR-HOM-015', 'complets-traditionnels', ELEG, 95000, 110000, true,
    ['0e1d9957-46b7-4789-8d2d-a22ae76a3177.jpg','36316032-06e8-44cb-a6a7-beb644b588e8.jpg','95f6ae90-48e4-42ee-9e9a-2a3b75a4d892.jpg'],
    'Ensemble assorti pour couple en kente vert et orange : tenue complète homme et femme pour vos cérémonies.'],
  ['Ensemble Duo « Harmonie »', 'ensemble-duo-harmonie', 'AFR-HOM-016', 'complets-traditionnels', ELEG, 88000, null, false,
    ['db546150-c239-4f8e-98ea-8a406f38ff61.jpeg'],
    'Duo élégant noir et wax : tunique homme et robe femme coordonnées.'],
  // ============ ENFANTS ============
  ['Tenue Traditionnelle « Petit Prince »', 'tenue-petit-prince', 'AFR-ENF-001', 'garcons', DEMO, 25000, null, true,
    ['376070cf-578e-4def-8c02-e25fffe5b6f8.jpeg','ecec33f0-93cb-407c-9c3f-4bcc8523601d.jpeg'],
    'Tenue traditionnelle rayée pour garçon avec chapeau et canne. Adorable pour les cérémonies.'],
  ['Agbada Enfant « Ankara »', 'agbada-enfant-ankara', 'AFR-ENF-002', 'garcons', DEMO, 28000, 33000, false,
    ['418033d9-7a79-455d-9067-1177fd585f63.jpeg'],
    'Agbada trois pièces en ankara coloré pour garçon. Le petit roi de la fête.'],
  ['Ensemble Garçon « Dandy »', 'ensemble-garcon-dandy', 'AFR-ENF-003', 'garcons', DEMO, 23000, null, false,
    ['428fa3b8-b63f-415b-85b5-9b7729e74407.jpeg'],
    'Chemise blanche et pantalon wax rayé, chapeau et lunettes : le style dandy pour vos petits.'],
  ['Chemise & Pantalon Wax Garçon', 'chemise-pantalon-wax-garcon', 'AFR-ENF-004', 'garcons', DEMO, 19500, null, false,
    ['ec4b2f9c-25c3-4a14-a277-e2910ed22c0a.jpeg'],
    'Ensemble chemise blanche et pantalon en wax pour garçon. Confortable et chic.'],
  ['Duo Enfants « Gala »', 'duo-enfants-gala', 'AFR-ENF-005', 'filles', DEMO, 45000, null, false,
    ['3f3a8041-305c-41d8-8e3b-6e0a7efed3ad.jpg'],
    'Costume bleu pour garçon et robe sirène dorée pour fille : le duo parfait pour les grands événements.'],
  ['Duo Enfants « Océan »', 'duo-enfants-ocean', 'AFR-ENF-006', 'filles', DEMO, 42000, 48000, false,
    ['4096c1dd-f940-4029-9435-d626e6beb3ba.jpg'],
    'Chemise wax bleue pour garçon et robe sirène bleue pour fille. Fraîcheur assortie.'],
  ['Duo Enfants « Prestige Noir »', 'duo-enfants-prestige-noir', 'AFR-ENF-007', 'filles', DEMO, 44000, null, false,
    ['6d6bdbf3-9028-4842-993b-d89716266a26.jpg'],
    'Duo élégant en noir et wax pour enfants : chemise garçon et robe sirène fille.'],
  // ============ ACCESSOIRES / BIJOUX ============
  ['Parure Corail « Reine Naa »', 'parure-corail-reine-naa', 'AFR-BIJ-010', 'bijoux', FATOU, 65000, 75000, true,
    ['5c638ac1-e1cf-475b-9b9e-5adfdc9b2a6d.jpeg','51cbbc38-82e6-47ad-8d20-1ce018ade701.jpeg'],
    'Grande parure en perles de corail véritable avec pendentifs dorés. Portée par les reines.'],
  ['Parure Corail « Oba »', 'parure-corail-oba', 'AFR-BIJ-011', 'bijoux', FATOU, 58000, null, false,
    ['f99cec0e-be28-48cf-905b-91f768e6de35.jpeg','b2586f24-dc5b-4d50-8d65-1a2d792aaaa2.jpeg'],
    'Parure corail aux grosses perles : collier, bracelet et boucles d\'oreilles de cérémonie.'],
  ['Parure Perles & Or « Kayan »', 'parure-perles-or-kayan', 'AFR-BIJ-012', 'bijoux', FATOU, 52000, null, false,
    ['65fd3096-7cac-48cd-8737-fa07849f9e8b.jpg','76bc789b-dd4f-4b13-b317-6d9ff1604c45.jpg'],
    'Parure raffinée en perles blanches et éléments dorés. Éclat garanti pour la mariée.'],
  ['Parure Mariage « Kunda »', 'parure-mariage-kunda', 'AFR-BIJ-013', 'bijoux', FATOU, 48000, 56000, false,
    ['c46c407e-6635-48f3-ba90-4fdb185b35d4.jpg'],
    'Parure de mariage perles et or : collier multi-rangs, boucles et accessoires assortis.'],
  ['Collier Cascade Turquoise', 'collier-cascade-turquoise', 'AFR-BIJ-014', 'bijoux', FATOU, 32000, null, false,
    ['880511f4-f855-4039-982c-7146ecc7f152.jpeg'],
    'Long collier multi-rangs en perles dégradées turquoise et vertes. Pièce artisanale unique.'],
  ['Bracelet Perlé « Ewe »', 'bracelet-perle-ewe', 'AFR-BIJ-015', 'bijoux', FATOU, 12000, null, false,
    ['82f6a33d-b13d-43f0-9ec1-e9672863be66.jpeg'],
    'Bracelet tissé en perles aux couleurs panafricaines. Fait main par nos artisans.'],
  ['Boucles d\'Oreilles Wax « Ashanti »', 'boucles-oreilles-wax-ashanti', 'AFR-BIJ-016', 'bijoux', FATOU, 15000, null, false,
    ['boucles-wax-1.jpg'],
    'Collection de boucles d\'oreilles en tissu wax et kente. Légères et colorées.'],
  // ============ CHAUSSURES ============
  ['Sandales Perlées « Massaï »', 'sandales-perlees-massai', 'AFR-CHA-001', 'sandales-claquettes', DEMO, 30000, 36000, true,
    ['sandales-perlees-1.jpg'],
    'Sandales artisanales ornées de perles multicolores montantes. Confort et tradition à chaque pas.'],
];

async function main() {
  // 1. Copier les images
  const base = path.join(__dirname, '..', 'uploads');
  for (const [src, dst] of COPIES) {
    fs.copyFileSync(path.join(base, src), path.join(base, dst));
  }
  console.log(`✅ ${COPIES.length} images copiées vers uploads/products`);

  // 2. Récupérer catégories et boutiques
  const cats = await db('categories').select('id', 'slug');
  const catBySlug = Object.fromEntries(cats.map(c => [c.slug, c.id]));
  const stores = await db('stores').select('id', 'owner_id');
  const ownerByStore = Object.fromEntries(stores.map(s => [s.id, s.owner_id]));

  // 3. Mettre à jour les produits existants
  for (const u of UPDATES) {
    const images = u.images.map(UP);
    const patch = { images: JSON.stringify(images), primary_image: images[0], updated_at: new Date() };
    if (u.rename) patch.name = u.rename;
    if (u.newSlug) patch.slug = u.newSlug;
    if (u.desc) { patch.description = u.desc; patch.short_description = u.desc; }
    if (u.catSlug && catBySlug[u.catSlug]) patch.category_id = catBySlug[u.catSlug];
    const n = await db('products').where({ slug: u.slug }).update(patch);
    console.log(n ? `✅ maj: ${u.slug}` : `⚠️ introuvable: ${u.slug}`);
  }

  // 4. Insérer les nouveaux produits
  let created = 0, skipped = 0;
  for (const [name, slug, sku, catSlug, storeId, price, compareAt, featured, imgs, desc] of NEW_PRODUCTS) {
    const catId = catBySlug[catSlug];
    if (!catId) { console.log(`⚠️ catégorie inconnue: ${catSlug} (${slug})`); continue; }
    const exists = await db('products').where({ slug }).first();
    if (exists) { skipped++; continue; }
    const images = imgs.map(UP);
    await db('products').insert({
      id: uuidv4(),
      name, slug, sku,
      description: desc,
      short_description: desc,
      store_id: storeId,
      vendor_id: ownerByStore[storeId] || null,
      category_id: catId,
      price,
      compare_at_price: compareAt,
      currency: 'FCFA',
      stock_quantity: 15 + Math.floor(Math.random() * 30),
      low_stock_threshold: 5,
      track_inventory: true,
      status: 'active',
      featured,
      images: JSON.stringify(images),
      primary_image: images[0],
      sizes_available: JSON.stringify(catSlug === 'bijoux' || catSlug.startsWith('tissus') ? [] : ['S', 'M', 'L', 'XL']),
      colors_available: JSON.stringify([]),
      requires_shipping: true,
      created_at: new Date(),
      updated_at: new Date(),
    });
    created++;
  }
  console.log(`✅ ${created} produits créés, ${skipped} déjà existants`);

  // 5. Résumé par catégorie principale
  const mains = await db('categories').whereNull('parent_id').select('id', 'name', 'path');
  for (const m of mains) {
    const ids = (await db('categories').where('path', m.path).orWhere('path', 'like', `${m.path}.%`).pluck('id'));
    const [{ count }] = await db('products').whereIn('category_id', ids).count('* as count');
    console.log(`📦 ${m.name}: ${count} produits`);
  }
  await db.destroy();
}

main().catch(e => { console.error('❌', e.message); process.exit(1); });
