const db = require('./src/config/database');

(async () => {
  try {
    const result = await db.raw(`
      SELECT constraint_name, constraint_type 
      FROM information_schema.table_constraints 
      WHERE table_name = 'product_reviews' 
      AND constraint_type = 'UNIQUE'
    `);
    
    console.log('✅ Contraintes UNIQUE sur product_reviews:');
    result.rows.forEach(row => {
      console.log(`  - ${row.constraint_name}: ${row.constraint_type}`);
    });
    
    if (result.rows.length === 0) {
      console.log('  ❌ Aucune contrainte UNIQUE trouvée !');
    }
    
    process.exit(0);
  } catch (err) {
    console.error('❌ Erreur:', err);
    process.exit(1);
  }
})();
