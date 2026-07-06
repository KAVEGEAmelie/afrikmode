const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src', 'controllers', 'vendor', 'vendorInventoryController.js');

console.log('🔧 Correction automatique de vendorInventoryController.js');
console.log('📂 Fichier:', filePath);

// Lire le contenu
let content = fs.readFileSync(filePath, 'utf8');
let changes = 0;

// Compter les occurrences avant
const beforeCount = (content.match(/vendor_id/g) || []).length;
console.log(`\n📊 Trouvé ${beforeCount} occurrences de vendor_id`);

// Stratégie:
// - Tables stock_movements et product_variants n'ont PAS vendor_id
// - Elles ont product_id → products → stores → owner_id
// - Il faut ajouter les JOINs appropriés

const lines = content.split('\n');
const newLines = [];

for (let i = 0; i < lines.length; i++) {
  let line = lines[i];
  
  // Pattern 1: .where('vendor_id', vendorId) dans des requêtes simples
  if (line.includes(".where('vendor_id', vendorId)")) {
    // Déterminer le contexte: quelle table?
    // Chercher en arrière pour trouver le db('table')
    let tableName = null;
    for (let j = Math.max(0, i - 5); j < i; j++) {
      const tableMatch = lines[j].match(/db\(['"](\w+)['"]|from\(['"](\w+)['"]/);
      if (tableMatch) {
        tableName = tableMatch[1] || tableMatch[2];
        break;
      }
    }
    
    // Vérifier si on a déjà un JOIN stores
    let hasStoresJoin = false;
    for (let j = Math.max(0, i - 10); j < i; j++) {
      if (lines[j].includes(".join('stores") || lines[j].includes('.join("stores')) {
        hasStoresJoin = true;
        break;
      }
    }
    
    if (!hasStoresJoin) {
      // Ajouter les JOINs nécessaires selon la table
      const indent = line.match(/^(\s*)/)[1];
      
      if (tableName === 'stock_movements' || tableName === 'product_variants') {
        // Ces tables nécessitent: table → products → stores
        newLines.push(`${indent}.join('products as p', '${tableName === 'stock_movements' ? 'sm' : 'pv'}.product_id', 'p.id')`);
        newLines.push(`${indent}.join('stores as s', 'p.store_id', 's.id')`);
        changes++;
      } else {
        // Autres cas: probablement déjà sur products
        newLines.push(`${indent}.join('stores as s', 'p.store_id', 's.id')`);
        changes++;
      }
    }
    
    // Remplacer vendor_id par s.owner_id
    line = line.replace(".where('vendor_id', vendorId)", ".where('s.owner_id', vendorId)");
  }
  
  // Pattern 2: vendor_id: vendorId dans les objets INSERT
  // Ces cas sont problématiques car vendor_id n'existe pas dans ces tables
  // Il faut comprendre le contexte pour savoir quoi faire
  if (line.includes('vendor_id: vendorId')) {
    // Vérifier si on insère dans une table qui devrait avoir owner_id
    console.log(`⚠️  Ligne ${i + 1}: vendor_id dans INSERT - nécessite vérification manuelle`);
    // On ne change pas automatiquement car il faut savoir dans quelle table on insère
  }
  
  // Pattern 3: .where('sm.vendor_id', vendorId) ou .where('pv.vendor_id', vendorId)
  if (line.includes(".where('sm.vendor_id', vendorId)") || line.includes(".where('pv.vendor_id', vendorId)")) {
    // Vérifier si on a les JOINs
    let hasProductsJoin = false;
    let hasStoresJoin = false;
    for (let j = Math.max(0, i - 15); j < i; j++) {
      if (lines[j].includes(".join('products")) hasProductsJoin = true;
      if (lines[j].includes(".join('stores")) hasStoresJoin = true;
    }
    
    const indent = line.match(/^(\s*)/)[1];
    const alias = line.includes('sm.vendor_id') ? 'sm' : 'pv';
    
    if (!hasProductsJoin) {
      newLines.push(`${indent}.join('products as p', '${alias}.product_id', 'p.id')`);
    }
    if (!hasStoresJoin) {
      newLines.push(`${indent}.join('stores as s', 'p.store_id', 's.id')`);
    }
    
    // Remplacer sm.vendor_id ou pv.vendor_id par s.owner_id
    line = line.replace(/\.(sm|pv)\.vendor_id/, 's.owner_id');
    changes++;
  }
  
  newLines.push(line);
}

content = newLines.join('\n');

// Écrire le fichier
fs.writeFileSync(filePath, content, 'utf8');

// Compter les occurrences après
const afterCount = (content.match(/vendor_id/g) || []).length;

console.log(`\n✅ ${beforeCount - afterCount} occurrences remplacées`);
console.log(`✅ ${changes} JOINs ajoutés`);

if (afterCount === 0) {
  console.log('\n🎉 Aucune occurrence de vendor_id restante - correction complète!');
} else {
  console.log(`\n⚠️  ${afterCount} occurrences de vendor_id restent`);
  console.log('Ces cas nécessitent probablement une vérification manuelle (INSERT statements)');
}
