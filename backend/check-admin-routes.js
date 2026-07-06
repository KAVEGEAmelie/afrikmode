const admin = require('./src/routes/admin/index.js');

console.log('Routes montées dans admin/index.js:');
admin.stack.forEach((r, i) => {
  const path = r.route?.path || r.regexp.toString();
  if (path.includes('stats') || path.includes('coupons') || path.includes('tickets') || path.includes('vendor-applications')) {
    console.log(`  ${i}: ${path}`);
  }
});

console.log('\nTotal routes:', admin.stack.length);
