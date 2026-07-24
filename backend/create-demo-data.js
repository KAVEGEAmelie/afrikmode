/**
 * Données de démonstration pour la soutenance AfrikMode
 * - 3 comptes propres : demo.client / demo.vendeur / demo.admin (mdp: Demo1234!)
 * - 1 boutique démo supplémentaire (visible sur /boutiques)
 * - 14 produits répartis dans les catégories vides (chaussures, tissus, accessoires, enfants…)
 *
 * Usage : node create-demo-data.js
 * Réexécutable sans doublons (upsert par email/slug/sku).
 */
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const knex = require('knex')(require('./knexfile').development);

const PASSWORD = 'Demo1234!';
const PLACEHOLD = (text, bg, fg = 'FFF9F6') =>
  `https://placehold.co/600x600/${bg}/${fg}?text=${encodeURIComponent(text)}`;

async function upsertUser({ email, first_name, last_name, role }) {
  const existing = await knex('users').where('email', email).first();
  const password_hash = await bcrypt.hash(PASSWORD, 12);
  if (existing) {
    await knex('users').where('id', existing.id).update({
      password_hash, role, status: 'active', email_verified: true,
      deleted_at: null, updated_at: knex.fn.now()
    });
    console.log(`♻️  Compte réactivé : ${email} (${role})`);
    return existing.id;
  }
  const id = crypto.randomUUID();
  await knex('users').insert({
    id, email, password_hash, first_name, last_name, role,
    status: 'active', email_verified: true,
    created_at: knex.fn.now(), updated_at: knex.fn.now()
  });
  console.log(`✅ Compte créé : ${email} (${role})`);
  return id;
}

async function upsertStore({ slug, name, description, owner_id, city }) {
  const existing = await knex('stores').where('slug', slug).first();
  if (existing) {
    await knex('stores').where('id', existing.id).update({
      owner_id, status: 'active', is_verified: true, deleted_at: null, updated_at: knex.fn.now()
    });
    console.log(`♻️  Boutique réactivée : ${name}`);
    return existing.id;
  }
  const id = crypto.randomUUID();
  await knex('stores').insert({
    id, name, slug, description,
    short_description: description.slice(0, 120),
    owner_id, status: 'active', is_verified: true,
    country: 'Togo', city, address: 'Quartier Tokoin, Rue des Artisans, Lomé',
    email: 'demo.vendeur@afrikmode.com',
    default_currency: 'XOF',
    created_at: knex.fn.now(), updated_at: knex.fn.now()
  });
  console.log(`✅ Boutique créée : ${name}`);
  return id;
}

async function upsertProduct(p, storeId, vendorId, catId) {
  const existing = await knex('products').where('slug', p.slug).first();
  // Photos réelles téléchargées dans uploads/products/demo/ (fallback : placeholder couleur)
  const fs = require('fs');
  const localImage = `products/demo/${p.slug}.jpg`;
  const hasLocal = fs.existsSync(`${__dirname}/uploads/${localImage}`);
  const imagePath = hasLocal ? localImage : p.image;
  const images = JSON.stringify([imagePath]);
  const base = {
    name: p.name, slug: p.slug, sku: p.sku,
    description: p.description,
    short_description: p.description.split('.')[0] + '.',
    store_id: storeId, vendor_id: vendorId, category_id: catId,
    price: p.price, compare_at_price: p.oldPrice || null, currency: 'FCFA',
    stock_quantity: p.stock, low_stock_threshold: 5, track_inventory: false,
    status: 'active', featured: !!p.featured,
    images, primary_image: imagePath,
    requires_shipping: true, deleted_at: null,
    updated_at: knex.fn.now()
  };
  if (existing) {
    await knex('products').where('id', existing.id).update(base);
    console.log(`♻️  Produit mis à jour : ${p.name}`);
  } else {
    await knex('products').insert({ id: crypto.randomUUID(), ...base, created_at: knex.fn.now() });
    console.log(`✅ Produit créé : ${p.name}`);
  }
}

(async () => {
  try {
    // ===== 1) Comptes de démo =====
    const clientId = await upsertUser({ email: 'demo.client@afrikmode.com', first_name: 'Awa', last_name: 'Démo', role: 'customer' });
    const vendeurId = await upsertUser({ email: 'demo.vendeur@afrikmode.com', first_name: 'Kossi', last_name: 'Créateur', role: 'vendor' });
    await upsertUser({ email: 'demo.admin@afrikmode.com', first_name: 'Admin', last_name: 'AfrikMode', role: 'admin' });

    // ===== 2) Boutique démo =====
    const demoStoreId = await upsertStore({
      slug: 'creations-kossi-demo',
      name: 'Créations Kossi',
      description: 'Atelier de mode africaine à Lomé : sandales artisanales, tissus wax authentiques et accessoires faits main. Boutique de démonstration.',
      owner_id: vendeurId,
      city: 'Lomé'
    });

    // Boutique existante (Atelier Kavege Wax)
    const kavegeStore = await knex('stores').where('slug', 'like', 'atelier-kavege-wax%').whereNull('deleted_at').first();
    const kavegeStoreId = kavegeStore?.id || demoStoreId;
    const kavegeVendorId = kavegeStore?.owner_id || vendeurId;

    // ===== 3) Catégories =====
    const cats = await knex('categories').whereNull('deleted_at').select('id', 'slug');
    const cat = {};
    cats.forEach(c => { cat[c.slug] = c.id; });

    // ===== 4) Produits de démo =====
    const P = [
      // — Chaussures —
      { slug: 'sandales-cuir-tresse-lome', name: 'Sandales en cuir tressé de Lomé', sku: 'DEMO-CH-001', cat: 'sandales-claquettes', price: 15500, oldPrice: 19000, stock: 24, featured: true, store: 'demo',
        image: PLACEHOLD('Sandales cuir tressé', '8B2E2E'),
        description: 'Sandales artisanales en cuir véritable tressé à la main par nos artisans de Lomé. Semelle confortable et résistante, idéales pour la saison chaude.' },
      { slug: 'baskets-wax-urban-africa', name: 'Baskets Wax Urban Africa', sku: 'DEMO-CH-002', cat: 'baskets-sneakers', price: 28000, stock: 15, store: 'demo',
        image: PLACEHOLD('Baskets Wax', 'D9744F'),
        description: 'Baskets montantes habillées de tissu wax authentique. Un mélange unique de street-style et de tradition africaine, doublure coton respirante.' },
      { slug: 'escarpins-kente-royal', name: 'Escarpins Kente Royal', sku: 'DEMO-CH-003', cat: 'escarpins-talons', price: 32500, oldPrice: 38000, stock: 8, store: 'kavege',
        image: PLACEHOLD('Escarpins Kente', '6E2020'),
        description: 'Escarpins élégants recouverts de tissu kente tissé au Ghana. Talon de 7 cm, parfaits pour les cérémonies et grandes occasions.' },
      { slug: 'mocassins-cuir-bogolan', name: 'Mocassins cuir et bogolan', sku: 'DEMO-CH-004', cat: 'mocassins-ville', price: 24000, stock: 12, store: 'demo',
        image: PLACEHOLD('Mocassins bogolan', '7E3F20'),
        description: 'Mocassins de ville en cuir souple rehaussés d\'empiècements en bogolan malien. Confort et caractère pour un style affirmé au bureau.' },
      // — Tissus & Textiles —
      { slug: 'coupon-wax-hollandais-6-yards', name: 'Coupon Wax hollandais 6 yards', sku: 'DEMO-TX-001', cat: 'tissus-wax', price: 18500, oldPrice: 22000, stock: 40, featured: true, store: 'kavege',
        image: PLACEHOLD('Wax 6 yards', 'B8952B', '2C1810'),
        description: 'Véritable wax hollandais 100 % coton, coupon de 6 yards. Motifs éclatants garantis grand teint, parfait pour robes, ensembles et boubous.' },
      { slug: 'kente-tisse-main-ghana', name: 'Kente tissé main du Ghana', sku: 'DEMO-TX-002', cat: 'kente', price: 45000, stock: 10, store: 'demo',
        image: PLACEHOLD('Kente Ghana', 'D4AF37', '2C1810'),
        description: 'Authentique bande de kente tissée à la main par les maîtres tisserands ashanti. Chaque motif raconte une histoire de sagesse et de prestige.' },
      { slug: 'bogolan-authentique-mali', name: 'Bogolan authentique du Mali', sku: 'DEMO-TX-003', cat: 'bogolan', price: 26500, stock: 18, store: 'kavege',
        image: PLACEHOLD('Bogolan Mali', '5C4033'),
        description: 'Toile de bogolan teinte à l\'argile fermentée selon la tradition bambara. Pièce unique aux motifs géométriques, teinture 100 % naturelle.' },
      // — Accessoires —
      { slug: 'collier-perles-krobo', name: 'Collier de perles Krobo', sku: 'DEMO-AC-001', cat: 'bijoux', price: 9500, stock: 30, featured: true, store: 'demo',
        image: PLACEHOLD('Collier Krobo', 'A63A3A'),
        description: 'Collier artisanal en perles de verre recyclé fabriquées par les artisans Krobo du Ghana. Chaque perle est unique, montage sur fil renforcé.' },
      { slug: 'sac-main-wax-cuir', name: 'Sac à main wax et cuir', sku: 'DEMO-AC-002', cat: 'sacs-maroquinerie', price: 21000, oldPrice: 25000, stock: 14, store: 'kavege',
        image: PLACEHOLD('Sac wax & cuir', '8B2E2E'),
        description: 'Sac à main structuré alliant cuir de vachette et tissu wax. Doublure coton, poche intérieure zippée, anses renforcées cousues main.' },
      { slug: 'foulard-soie-motifs-adinkra', name: 'Foulard soie motifs Adinkra', sku: 'DEMO-AC-003', cat: 'foulards-chales', price: 12500, stock: 22, store: 'demo',
        image: PLACEHOLD('Foulard Adinkra', 'D9744F'),
        description: 'Foulard en soie légère orné de symboles Adinkra sérigraphiés. 90 × 90 cm, se porte en carré, en turban ou noué au sac.' },
      // — Femmes / Hommes —
      { slug: 'robe-sirene-wax-premium', name: 'Robe sirène en wax premium', sku: 'DEMO-VF-001', cat: 'robes', price: 38500, oldPrice: 45000, stock: 9, featured: true, store: 'kavege',
        image: PLACEHOLD('Robe sirène wax', '6E2020'),
        description: 'Robe de cérémonie coupe sirène en wax premium, doublée. Confection sur-mesure possible, fermeture invisible dans le dos.' },
      { slug: 'grand-boubou-bazin-brode', name: 'Grand boubou bazin brodé', sku: 'DEMO-VH-001', cat: 'agbada-grands-boubous', price: 55000, stock: 6, store: 'demo',
        image: PLACEHOLD('Boubou bazin', '2F5D3A'),
        description: 'Grand boubou trois pièces en bazin riche brodé main. Ensemble complet : boubou, tunique et pantalon assortis. Majestueux pour les grandes occasions.' },
      // — Enfants —
      { slug: 'robe-fillette-wax-papillon', name: 'Robe fillette wax Papillon', sku: 'DEMO-EN-001', cat: 'filles', price: 11000, stock: 20, store: 'kavege',
        image: PLACEHOLD('Robe fillette', 'C75B8B'),
        description: 'Adorable robe en wax pour fillette de 2 à 10 ans, motifs papillons colorés. Coton doux, coupe évasée confortable pour jouer.' },
      { slug: 'ensemble-garcon-dashiki-mini', name: 'Ensemble garçon Dashiki Mini', sku: 'DEMO-EN-002', cat: 'garcons', price: 13500, stock: 16, store: 'demo',
        image: PLACEHOLD('Dashiki enfant', '3D6B8E'),
        description: 'Ensemble deux pièces dashiki et pantalon pour garçon de 3 à 12 ans. Broderies traditionnelles au col, coton léger et résistant.' }
    ];

    for (const p of P) {
      if (!cat[p.cat]) { console.log(`⚠️  Catégorie absente : ${p.cat} — produit ignoré (${p.name})`); continue; }
      const storeId = p.store === 'demo' ? demoStoreId : kavegeStoreId;
      const vendorId = p.store === 'demo' ? vendeurId : kavegeVendorId;
      await upsertProduct(p, storeId, vendorId, cat[p.cat]);
    }

    // ===== Récapitulatif =====
    const [{ count }] = await knex('products').whereNull('deleted_at').where('status', 'active').count('* as count');
    console.log('\n─────────────────────────────');
    console.log(`📦 Produits actifs en base : ${count}`);
    console.log('👤 Comptes de démo (mdp: Demo1234!) :');
    console.log('   Client  : demo.client@afrikmode.com');
    console.log('   Vendeur : demo.vendeur@afrikmode.com');
    console.log('   Admin   : demo.admin@afrikmode.com');
    process.exit(0);
  } catch (e) {
    console.error('❌ Erreur :', e.message);
    process.exit(1);
  }
})();
