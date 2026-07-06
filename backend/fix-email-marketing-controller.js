const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src', 'controllers', 'vendor', 'vendorEmailMarketingController.js');

console.log('🔧 Correction automatique de vendorEmailMarketingController.js');
console.log('📂 Fichier:', filePath);

// Lire le contenu
let content = fs.readFileSync(filePath, 'utf8');
let changes = 0;

// Compter les occurrences avant
const beforeCount = (content.match(/vendor_id/g) || []).length;
console.log(`\n📊 Trouvé ${beforeCount} occurrences de vendor_id`);

// Remplacer vendor_id par created_by dans les WHERE clauses
const before1 = content;
content = content.replace(/\.where\('vendor_id', vendorId\)/g, ".where('created_by', vendorId)");
if (content !== before1) changes++;

// Remplacer dans les objets d'insertion
const before2 = content;
content = content.replace(/vendor_id: vendorId,/g, "created_by: vendorId,");
if (content !== before2) changes++;

// Remplacer dans les WHERE OR NULL
const before3 = content;
content = content.replace(/\.orWhereNull\('vendor_id'\)/g, ".orWhereNull('created_by')");
if (content !== before3) changes++;

// Remplacer dans les conditions WHERE sur this
const before4 = content;
content = content.replace(/this\.where\('vendor_id', vendorId\)/g, "this.where('created_by', vendorId)");
if (content !== before4) changes++;

// Cas spécial ligne 156: WHERE sur products nécessite un JOIN stores
// Chercher les patterns avec p.vendor_id
const lines = content.split('\n');
const newLines = [];
let line156Fixed = false;

for (let i = 0; i < lines.length; i++) {
  let line = lines[i];
  
  // Si la ligne contient .where('p.vendor_id', vendorId)
  if (line.includes(".where('p.vendor_id', vendorId)")) {
    // Vérifier si on a déjà un JOIN stores dans les lignes précédentes
    let hasStoresJoin = false;
    for (let j = Math.max(0, i - 10); j < i; j++) {
      if (lines[j].includes(".join('stores") || lines[j].includes('.join("stores')) {
        hasStoresJoin = true;
        break;
      }
    }
    
    if (!hasStoresJoin) {
      // Ajouter le JOIN stores
      const indent = line.match(/^(\s*)/)[1];
      newLines.push(`${indent}.join('stores as s', 'p.store_id', 's.id')`);
      line156Fixed = true;
      changes++;
    }
    
    // Remplacer p.vendor_id par s.owner_id
    line = line.replace(".where('p.vendor_id', vendorId)", ".where('s.owner_id', vendorId)");
  }
  
  newLines.push(line);
}

content = newLines.join('\n');

// Écrire le fichier
fs.writeFileSync(filePath, content, 'utf8');

// Compter les occurrences après
const afterCount = (content.match(/vendor_id/g) || []).length;

console.log(`\n✅ ${beforeCount - afterCount} occurrences remplacées`);
console.log(`✅ ${changes} types de changements effectués`);
if (line156Fixed) console.log(`✅ JOIN stores ajouté pour p.vendor_id`);

if (afterCount === 0) {
  console.log('\n🎉 Aucune occurrence de vendor_id restante - correction complète!');
} else {
  console.log(`\n⚠️  ${afterCount} occurrences de vendor_id restent (vérification manuelle recommandée)`);
}
