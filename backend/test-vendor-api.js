/**
 * Test de l'endpoint API vendor messages
 */

const http = require('http');

// Token du vendeur (à récupérer depuis la DB ou localStorage)
const VENDOR_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjFmN2QyM2UwLTEyMzQtNGEzMC1hOGIyLWRkNTA2YmI0Y2NjMyIsImVtYWlsIjoidmVuZGV1cjFAdGVzdC5jb20iLCJyb2xlIjoidmVuZG9yIiwidmVuZG9ySWQiOiIxZjdkMjNlMC0xMjM0LTRhMzAtYThiMi1kZDUwNmJiNGNjYzMiLCJpYXQiOjE3MzQ0NDQ4NzEsImV4cCI6MTczNzAzNjg3MX0.pZcV5FZzAr4-qMEQwjrvHYE8FcBHRGgUBvmZmjKWc_8';

const options = {
  hostname: 'localhost',
  port: 3001,
  path: '/api/vendor/messages',
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${VENDOR_TOKEN}`,
    'Content-Type': 'application/json'
  }
};

console.log('🔍 Test de l\'endpoint API vendor messages\n');
console.log(`📡 Requête: GET ${options.hostname}:${options.port}${options.path}\n`);

const req = http.request(options, (res) => {
  let data = '';

  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    console.log(`📊 Status Code: ${res.statusCode}\n`);
    
    try {
      const jsonData = JSON.parse(data);
      console.log('✅ Réponse JSON:');
      console.log(JSON.stringify(jsonData, null, 2));
      
      if (jsonData.success && jsonData.data.conversations) {
        console.log(`\n📬 ${jsonData.data.conversations.length} conversation(s) trouvée(s)`);
        
        jsonData.data.conversations.forEach((conv, i) => {
          console.log(`\n${i + 1}. ${conv.customer_first_name} ${conv.customer_last_name}`);
          console.log(`   Email: ${conv.customer_email}`);
          console.log(`   Dernier message: ${conv.last_message}`);
          console.log(`   Messages non lus: ${conv.unread_count}`);
        });
      }
    } catch (error) {
      console.error('❌ Erreur de parsing JSON:', error.message);
      console.log('Données brutes:', data);
    }
  });
});

req.on('error', (error) => {
  console.error('❌ Erreur de requête:', error.message);
});

req.end();
