/**
 * Script pour remplacer toutes les occurrences de vendor_id par owner_id
 * dans les contrôleurs et routes vendeur où on interroge la table stores
 * 
 * La table stores utilise owner_id, pas vendor_id
 */

const fs = require('fs');
const path = require('path');

// Fichiers à corriger
const filesToFix = [
  // Contrôleurs vendeur
  'src/controllers/vendor/vendorMarketingController.js',
  'src/controllers/vendor/vendorReviewController.js',
  'src/controllers/vendor/vendorDashboardController.js',
  // Ajouter d'autres fichiers si nécessaire
];

function fixFile(filePath) {
  const fullPath = path.join(__dirname, filePath);
  
  if (!fs.existsSync(fullPath)) {
    console.log(`⚠️  Fichier non trouvé: ${filePath}`);
    return false;
  }

  let content = fs.readFileSync(fullPath, 'utf8');
  let modified = false;

  // Pattern 1: .where('vendor_id', -> .where('owner_id',
  if (content.includes(".where('vendor_id'")) {
    content = content.replace(/\.where\('vendor_id'/g, ".where('owner_id'");
    modified = true;
    console.log(`✅ Corrigé: .where('vendor_id') → .where('owner_id') dans ${filePath}`);
  }

  // Pattern 2: .where("vendor_id", -> .where("owner_id",
  if (content.includes('.where("vendor_id"')) {
    content = content.replace(/\.where\("vendor_id"/g, '.where("owner_id"');
    modified = true;
    console.log(`✅ Corrigé: .where("vendor_id") → .where("owner_id") dans ${filePath}`);
  }

  // Pattern 3: where vendor_id = -> where owner_id =
  if (content.includes('where vendor_id =')) {
    content = content.replace(/where vendor_id =/g, 'where owner_id =');
    modified = true;
    console.log(`✅ Corrigé: where vendor_id = → where owner_id = dans ${filePath}`);
  }

  // Pattern 4: { vendor_id: -> { owner_id:
  if (content.includes('vendor_id:') && content.includes('from("stores")')) {
    const lines = content.split('\n');
    let inStoresContext = false;
    
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].includes('from("stores")') || lines[i].includes("from('stores')")) {
        inStoresContext = true;
      }
      
      if (inStoresContext && lines[i].includes('vendor_id:')) {
        lines[i] = lines[i].replace(/vendor_id:/g, 'owner_id:');
        modified = true;
        console.log(`✅ Corrigé: vendor_id: → owner_id: dans ${filePath} ligne ${i + 1}`);
      }
      
      if (lines[i].includes(');') || lines[i].includes('})')) {
        inStoresContext = false;
      }
    }
    
    content = lines.join('\n');
  }

  if (modified) {
    fs.writeFileSync(fullPath, content, 'utf8');
    return true;
  }

  console.log(`ℹ️  Aucune modification nécessaire: ${filePath}`);
  return false;
}

console.log('\n🔧 CORRECTION VENDOR_ID → OWNER_ID\n');
console.log('='.repeat(60));

let totalFixed = 0;

for (const file of filesToFix) {
  if (fixFile(file)) {
    totalFixed++;
  }
}

console.log('\n' + '='.repeat(60));
console.log(`📊 Résumé: ${totalFixed}/${filesToFix.length} fichiers modifiés`);

if (totalFixed > 0) {
  console.log('\n✅ Corrections terminées !');
  console.log('💡 Redémarrez le serveur pour appliquer les changements');
} else {
  console.log('\nℹ️  Aucune correction nécessaire');
}

console.log('');
