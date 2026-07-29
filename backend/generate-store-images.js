/**
 * Génère des logos SVG pour les boutiques et assigne une image produit comme bannière.
 * Usage: node generate-store-images.js
 */
const fs = require('fs');
const path = require('path');
const db = require('./src/config/database');

const UPLOADS_STORES = path.join(__dirname, 'uploads', 'stores');

// Palettes aux couleurs africaines par boutique
const THEMES = [
  { bg1: '#8B2E2E', bg2: '#D4A017', accent: '#F5E6CA' }, // bordeaux / or
  { bg1: '#1B4332', bg2: '#95D5B2', accent: '#FFFFFF' }, // vert forêt
  { bg1: '#6D3B00', bg2: '#E07B00', accent: '#FFF3E0' }, // terre / orange
  { bg1: '#3D0066', bg2: '#B370E0', accent: '#F3E8FF' }, // violet wax
  { bg1: '#0B3D91', bg2: '#5AA9E6', accent: '#EAF4FF' }  // indigo
];

function slugify(name) {
  return name.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function initials(name) {
  const words = name.replace(/\bby\b|\bde\b|\bdu\b/gi, '').trim().split(/\s+/);
  return words.slice(0, 2).map(w => w[0].toUpperCase()).join('');
}

function makeLogoSvg(name, theme) {
  const ini = initials(name);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${theme.bg1}"/>
      <stop offset="100%" stop-color="${theme.bg2}"/>
    </linearGradient>
    <pattern id="wax" width="40" height="40" patternUnits="userSpaceOnUse">
      <circle cx="20" cy="20" r="3" fill="${theme.accent}" opacity="0.18"/>
      <circle cx="0" cy="0" r="3" fill="${theme.accent}" opacity="0.12"/>
      <circle cx="40" cy="40" r="3" fill="${theme.accent}" opacity="0.12"/>
    </pattern>
  </defs>
  <rect width="400" height="400" rx="48" fill="url(#g)"/>
  <rect width="400" height="400" rx="48" fill="url(#wax)"/>
  <circle cx="200" cy="200" r="120" fill="none" stroke="${theme.accent}" stroke-width="6" opacity="0.85"/>
  <text x="200" y="238" font-family="Georgia, serif" font-size="110" font-weight="bold"
        text-anchor="middle" fill="${theme.accent}">${ini}</text>
</svg>`;
}

function makeBannerSvg(name, theme) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="360" viewBox="0 0 1200 360">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${theme.bg1}"/>
      <stop offset="100%" stop-color="${theme.bg2}"/>
    </linearGradient>
    <pattern id="wax" width="60" height="60" patternUnits="userSpaceOnUse">
      <path d="M0 30 Q15 10 30 30 T60 30" stroke="${theme.accent}" stroke-width="2" fill="none" opacity="0.15"/>
      <circle cx="30" cy="15" r="4" fill="${theme.accent}" opacity="0.15"/>
    </pattern>
  </defs>
  <rect width="1200" height="360" fill="url(#g)"/>
  <rect width="1200" height="360" fill="url(#wax)"/>
  <text x="600" y="200" font-family="Georgia, serif" font-size="64" font-weight="bold"
        text-anchor="middle" fill="${theme.accent}">${name}</text>
  <text x="600" y="260" font-family="Georgia, serif" font-size="26"
        text-anchor="middle" fill="${theme.accent}" opacity="0.85">Mode africaine authentique</text>
</svg>`;
}

(async () => {
  try {
    fs.mkdirSync(UPLOADS_STORES, { recursive: true });

    const stores = await db('stores').whereNull('deleted_at').select('id', 'name');
    let i = 0;

    for (const store of stores) {
      const theme = THEMES[i % THEMES.length];
      const slug = slugify(store.name);

      // Logo SVG
      const logoFile = `${slug}-logo.svg`;
      fs.writeFileSync(path.join(UPLOADS_STORES, logoFile), makeLogoSvg(store.name, theme));

      // Bannière : image du premier produit de la boutique si dispo, sinon SVG
      let bannerUrl;
      const product = await db('products')
        .where('store_id', store.id)
        .whereNull('deleted_at')
        .whereNotNull('images')
        .first('images');

      let productImage = null;
      if (product?.images) {
        try {
          const imgs = typeof product.images === 'string' ? JSON.parse(product.images) : product.images;
          if (Array.isArray(imgs) && imgs.length > 0) {
            productImage = typeof imgs[0] === 'string' ? imgs[0] : imgs[0]?.url;
          }
        } catch (_) { /* ignore */ }
      }

      if (productImage) {
        // Normaliser le chemin en /uploads/products/xxx
        const fileName = productImage.split('/').pop();
        const src = path.join(__dirname, 'uploads', 'products', fileName);
        if (fs.existsSync(src)) {
          bannerUrl = `/uploads/products/${fileName}`;
        }
      }

      if (!bannerUrl) {
        const bannerFile = `${slug}-banner.svg`;
        fs.writeFileSync(path.join(UPLOADS_STORES, bannerFile), makeBannerSvg(store.name, theme));
        bannerUrl = `/uploads/stores/${bannerFile}`;
      }

      await db('stores').where('id', store.id).update({
        logo_url: `/uploads/stores/${logoFile}`,
        banner_url: bannerUrl,
        updated_at: db.fn.now()
      });

      console.log(`✅ ${store.name} → logo: /uploads/stores/${logoFile} | bannière: ${bannerUrl}`);
      i++;
    }

    console.log('\nTerminé.');
    process.exit(0);
  } catch (err) {
    console.error('Erreur:', err.message);
    process.exit(1);
  }
})();
