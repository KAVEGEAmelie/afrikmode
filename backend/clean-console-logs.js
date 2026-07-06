/**
 * Script pour nettoyer les console.log dans les composants vendeur
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const VENDOR_PATH = path.join(__dirname, '..', 'thesymo-platform', 'afrikmode-client-app', 'src', 'app', 'features', 'vendor');

// Fichiers à exclure du nettoyage (garder les console.log utiles)
const EXCLUDE_FILES = [
  'vendor-notification.service.ts' // Garder pour le debug WebSocket
];

function getAllTsFiles(dir, fileList = []) {
  const files = fs.readdirSync(dir);

  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      getAllTsFiles(filePath, fileList);
    } else if (file.endsWith('.ts') && !EXCLUDE_FILES.includes(file)) {
      fileList.push(filePath);
    }
  });

  return fileList;
}

function cleanConsoleLogs(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  const originalContent = content;

  // Patterns de console.log à supprimer
  const patterns = [
    // console.log simple
    /\s*console\.log\([^)]*\);?\s*\n/g,
    // console.log avec emoji
    /\s*console\.log\(['"][^'"]*['"],\s*[^)]*\);?\s*\n/g,
    // console.error, console.warn, console.info (optionnel)
    /\s*console\.(error|warn|info)\([^)]*\);?\s*\n/g,
  ];

  patterns.forEach(pattern => {
    content = content.replace(pattern, '');
  });

  // Supprimer les lignes vides en trop
  content = content.replace(/\n\n\n+/g, '\n\n');

  if (content !== originalContent) {
    fs.writeFileSync(filePath, content, 'utf8');
    return true;
  }

  return false;
}

function main() {
  console.log('🧹 Nettoyage des console.log dans les composants vendeur...\n');
  console.log('📁 Chemin:', VENDOR_PATH);
  console.log('=' .repeat(60));

  if (!fs.existsSync(VENDOR_PATH)) {
    console.error('❌ Le chemin vendeur n\'existe pas:', VENDOR_PATH);
    return;
  }

  const tsFiles = getAllTsFiles(VENDOR_PATH);
  console.log(`\n📊 ${tsFiles.length} fichiers TypeScript trouvés\n`);

  let cleanedCount = 0;
  let totalConsoleLogsRemoved = 0;

  tsFiles.forEach((file, index) => {
    const relativePath = path.relative(VENDOR_PATH, file);

    // Compter les console.log avant nettoyage
    const content = fs.readFileSync(file, 'utf8');
    const consoleLogCount = (content.match(/console\.(log|error|warn|info)/g) || []).length;

    if (consoleLogCount > 0) {
      console.log(`${index + 1}. ${relativePath} - ${consoleLogCount} console.log`);

      if (cleanConsoleLogs(file)) {
        cleanedCount++;
        totalConsoleLogsRemoved += consoleLogCount;
        console.log(`   ✅ Nettoyé`);
      }
    }
  });

  console.log('\n' + '='.repeat(60));
  console.log('📊 RÉSUMÉ DU NETTOYAGE');
  console.log('='.repeat(60));
  console.log(`Fichiers analysés: ${tsFiles.length}`);
  console.log(`Fichiers nettoyés: ${cleanedCount}`);
  console.log(`Console.log supprimés: ~${totalConsoleLogsRemoved}`);
  console.log('='.repeat(60));

  if (cleanedCount > 0) {
    console.log('\n✅ Nettoyage terminé avec succès!');
    console.log('\n💡 N\'oubliez pas de:');
    console.log('   1. Vérifier que l\'application fonctionne toujours');
    console.log('   2. Commit les changements avec git');
  } else {
    console.log('\n✅ Aucun console.log à nettoyer!');
  }
}

main();
