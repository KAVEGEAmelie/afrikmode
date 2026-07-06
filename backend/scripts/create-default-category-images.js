/**
 * Script pour créer des images par défaut pour les catégories
 */

const fs = require('fs');
const path = require('path');

// Créer le dossier si nécessaire
const categoriesDir = path.join(__dirname, '..', 'uploads', 'categories');
if (!fs.existsSync(categoriesDir)) {
  fs.mkdirSync(categoriesDir, { recursive: true });
  console.log('✅ Dossier uploads/categories créé');
}

// Liste des catégories à créer
const categories = [
  'femmes',
  'hommes', 
  'enfants',
  'accessoires',
  'tissus',
  'robes',
  'boubous',
  'ensembles-femmes',
  'hauts',
  'jupes',
  'dashiki',
  'agbada',
  'complets-hommes',
  'bijoux',
  'sacs',
  'foulards',
  'chaussures',
  'wax',
  'kente',
  'bogolan',
  'default'
];

// Créer une image placeholder SVG pour chaque catégorie
categories.forEach(category => {
  const fileName = `${category}.jpg`;
  const filePath = path.join(categoriesDir, fileName);
  
  // Ne pas écraser si le fichier existe déjà
  if (fs.existsSync(filePath)) {
    console.log(`⏭️  ${fileName} existe déjà`);
    return;
  }

  // Créer une image SVG simple
  const colors = {
    'femmes': '#FF6B9D',
    'hommes': '#4A90E2',
    'enfants': '#FFD93D',
    'accessoires': '#9B59B6',
    'tissus': '#E67E22',
    'robes': '#E91E63',
    'boubous': '#D81B60',
    'ensembles-femmes': '#F06292',
    'hauts': '#FF4081',
    'jupes': '#EC407A',
    'dashiki': '#1976D2',
    'agbada': '#1565C0',
    'complets-hommes': '#0D47A1',
    'bijoux': '#7B1FA2',
    'sacs': '#6A1B9A',
    'foulards': '#4A148C',
    'chaussures': '#880E4F',
    'wax': '#F57C00',
    'kente': '#EF6C00',
    'bogolan': '#E65100',
    'default': '#757575'
  };

  const color = colors[category] || '#757575';
  const displayName = category.charAt(0).toUpperCase() + category.slice(1).replace(/-/g, ' ');

  const svgContent = `<svg width="400" height="400" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="grad-${category}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:${color};stop-opacity:1" />
      <stop offset="100%" style="stop-color:${color};stop-opacity:0.7" />
    </linearGradient>
  </defs>
  <rect width="400" height="400" fill="url(#grad-${category})" />
  <text x="50%" y="50%" text-anchor="middle" dy=".3em" fill="white" font-family="Arial, sans-serif" font-size="36" font-weight="bold">${displayName}</text>
  <circle cx="200" cy="120" r="40" fill="white" opacity="0.3"/>
  <circle cx="280" cy="180" r="25" fill="white" opacity="0.2"/>
  <circle cx="120" cy="280" r="35" fill="white" opacity="0.2"/>
</svg>`;

  fs.writeFileSync(filePath, svgContent);
  console.log(`✅ ${fileName} créé`);
});

console.log('\n✅ Images de catégories créées avec succès!');
console.log('📁 Emplacement:', categoriesDir);
console.log('\n💡 Note: Ce sont des images SVG placeholder. Vous pouvez les remplacer par de vraies photos.');
