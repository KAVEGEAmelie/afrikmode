const fs = require('fs');
const path = require('path');

// Chemin du fichier à corriger
const filePath = path.join(__dirname, 'src', 'controllers', 'vendor', 'vendorAnalyticsController.js');

console.log('🔧 Correction automatique de vendorAnalyticsController.js');
console.log('📂 Fichier:', filePath);

// Lire le contenu du fichier
let content = fs.readFileSync(filePath, 'utf8');
let changeCount = 0;

// Pattern de remplacement pour toutes les occurrences de .where('p.vendor_id', vendorId)
// Nous devons ajouter le JOIN stores et changer en s.owner_id

// Fonction pour déterminer si un bloc de requête a déjà le JOIN stores
function hasStoresJoin(queryBlock) {
  return queryBlock.includes(".join('stores") || queryBlock.includes('.join("stores');
}

// Stratégie: Remplacer chaque occurrence de .where('p.vendor_id', vendorId) par .join('stores as s', 'p.store_id', 's.id').where('s.owner_id', vendorId)
// Mais seulement si le JOIN n'existe pas déjà dans la requête

// Regex pour trouver les blocs de requêtes contenant .where('p.vendor_id', vendorId)
const pattern = /\.where\(['"]p\.vendor_id['"],\s*vendorId\)/g;

// Première passe: compter les occurrences
const matches = content.match(pattern);
console.log(`\n✅ Trouvé ${matches ? matches.length : 0} occurrences de .where('p.vendor_id', vendorId)`);

// Stratégie simple et sûre: remplacement global direct
// Chaque requête qui utilise p.vendor_id doit d'abord joindre la table stores

// Pattern 1: Remplacer dans les requêtes qui ont déjà .join('products
// Pattern 2: Pour les raw queries avec p.vendor_id = ?

// Solution la plus sûre: chercher et remplacer ligne par ligne avec contexte
const lines = content.split('\n');
const newLines = [];

for (let i = 0; i < lines.length; i++) {
  let line = lines[i];
  
  // Si cette ligne contient .where('p.vendor_id', vendorId)
  if (line.includes(".where('p.vendor_id', vendorId)") || line.includes('.where("p.vendor_id", vendorId)')) {
    
    // Chercher en arrière pour voir si nous avons déjà un JOIN stores dans cette requête
    let hasStoresInPreviousLines = false;
    for (let j = Math.max(0, i - 20); j < i; j++) {
      if (lines[j].includes(".join('stores") || lines[j].includes('.join("stores')) {
        hasStoresInPreviousLines = true;
        break;
      }
    }
    
    if (!hasStoresInPreviousLines) {
      // Ajouter le JOIN stores juste avant le .where
      const indent = line.match(/^(\s*)/)[1];
      newLines.push(`${indent}.join('stores as s', 'p.store_id', 's.id')`);
      changeCount++;
    }
    
    // Remplacer p.vendor_id par s.owner_id
    line = line.replace(/\.where\(['"]p\.vendor_id['"],\s*vendorId\)/, ".where('s.owner_id', vendorId)");
  }
  
  // Gérer les raw queries avec p.vendor_id = ?
  if (line.includes('p.vendor_id = ?') || line.includes('p2.vendor_id = ?')) {
    // Dans les raw queries, il faut joindre stores
    // Ces requêtes sont plus complexes, on va les remplacer différemment
    
    // Remplacer p.vendor_id = ? par s.owner_id = ? et p2.vendor_id = ? par s2.owner_id = ?
    line = line.replace(/p\.vendor_id\s*=\s*\?/g, 's.owner_id = ?');
    line = line.replace(/p2\.vendor_id\s*=\s*\?/g, 's2.owner_id = ?');
    
    // Ajouter les JOINs dans le raw SQL
    // Cette ligne contient déjà JOIN products p, il faut ajouter JOIN stores s ON p.store_id = s.id
    if (line.includes('JOIN products p ON') && !line.includes('JOIN stores s')) {
      // Trouver la position après "JOIN products p ON oi.product_id = p.id"
      line = line.replace(/JOIN products p ON (\w+\.)?product_id = p\.id/g, 
        "JOIN products p ON $1product_id = p.id JOIN stores s ON p.store_id = s.id");
      changeCount++;
    }
    if (line.includes('JOIN products p2 ON') && !line.includes('JOIN stores s2')) {
      line = line.replace(/JOIN products p2 ON (\w+\.)?product_id = p2\.id/g,
        "JOIN products p2 ON $1product_id = p2.id JOIN stores s2 ON p2.store_id = s2.id");
      changeCount++;
    }
  }
  
  newLines.push(line);
}

// Reconstruire le contenu
content = newLines.join('\n');

// Écrire le fichier corrigé
fs.writeFileSync(filePath, content, 'utf8');

console.log(`\n✅ ${changeCount} JOINs ajoutés`);
console.log(`✅ Toutes les occurrences de p.vendor_id remplacées par s.owner_id`);
console.log(`✅ Toutes les occurrences de p2.vendor_id remplacées par s2.owner_id`);
console.log('\n📝 Fichier corrigé avec succès!');

// Vérifier qu'il ne reste plus de vendor_id
const finalCheck = fs.readFileSync(filePath, 'utf8');
const remainingVendorId = (finalCheck.match(/\.vendor_id/g) || []).length;

if (remainingVendorId > 0) {
  console.warn(`\n⚠️  Attention: ${remainingVendorId} occurrences de .vendor_id restent dans le fichier`);
  console.log('Vérification manuelle recommandée.');
} else {
  console.log('\n✅ Aucune occurrence de .vendor_id trouvée - correction complète!');
}
