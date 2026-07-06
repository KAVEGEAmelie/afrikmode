const db = require('./src/config/database');

db.raw("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'users' ORDER BY ordinal_position")
  .then(result => {
    console.log('\n📊 STRUCTURE TABLE USERS:\n');
    result.rows.forEach(col => {
      console.log(`  ${col.column_name.padEnd(30)} ${col.data_type}`);
    });
    return db.destroy();
  })
  .catch(err => {
    console.error(err);
    db.destroy();
  });
