const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const ChatService = require('./services/chatService');
const i18nMiddleware = require('./middleware/i18n');
const currencyMiddleware = require('./middleware/currency');
require('dotenv').config({ path: './config.env' });


// 🔒 VALIDATION DE LA CONFIGURATION AU DÉMARRAGE
const EnvValidator = require('./config/envValidator');
const envValidator = new EnvValidator();
envValidator.validate();

// Initialiser les services de rapports programmés
const scheduledReportService = require('./services/scheduledReportService');
const reportService = require('./services/reportService');
const cron = require('node-cron');

// Initialiser les services de sécurité avancés
const systemLogService = require('./services/systemLogService');
const systemMonitoringService = require('./services/systemMonitoringService');
const advancedRateLimitService = require('./services/advancedRateLimitService');

// Swagger documentation
const { setupSwagger } = require('./config/swagger');

// GraphQL server
const { GraphQLServer } = require('./graphql/server');

// Webhook service
const webhookService = require('./services/webhookService');

const app = express();
// Créer le serveur avec une limite de headers augmentée pour éviter l'erreur 431
// lors des uploads avec des tokens JWT volumineux
const server = http.createServer({
  maxHeaderSize: 32768 // 32KB au lieu de 8KB par défaut
}, app);
const PORT = process.env.PORT || 3001;

// Créer les dossiers d'upload s'ils n'existent pas
const fs = require('fs');
const uploadDirs = [
  'uploads',
  'uploads/products',
  'uploads/users',
  'uploads/stores',
  'uploads/stores/documents',
  'uploads/categories',
  'uploads/temp'
];
uploadDirs.forEach(dir => {
  const dirPath = path.join(__dirname, '..', dir);
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
    console.log(`📁 Dossier créé: ${dir}`);
  }
});

// Configuration Socket.io
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true
  },
  transports: ['websocket', 'polling']
});

// Initialiser le service de chat
const chatService = new ChatService(io);

// Initialiser le service de notifications vendeur en temps réel
const VendorNotificationSocketService = require('./services/vendorNotificationSocketService');
const vendorNotificationSocket = new VendorNotificationSocketService(io);

// Programmation de tâches de maintenance
// Nettoyage des rapports expirés tous les jours à 2h du matin
cron.schedule('0 2 * * *', async () => {
  try {
    const deletedCount = await reportService.cleanExpiredReports();
    console.log(`🧹 Maintenance: ${deletedCount} rapport(s) expiré(s) supprimé(s)`);
    
    await systemLogService.info(
      systemLogService.categories.SYSTEM,
      `Nettoyage automatique des rapports expirés`,
      { deleted_count: deletedCount }
    );
  } catch (error) {
    console.error('❌ Erreur lors du nettoyage des rapports expirés:', error);
    
    await systemLogService.error(
      systemLogService.categories.SYSTEM,
      'Erreur lors du nettoyage automatique des rapports expirés',
      { error: error.message },
      null,
      error
    );
  }
}, {
  timezone: 'Europe/Paris'
});

// Nettoyage des anciens logs tous les dimanches à 3h du matin
cron.schedule('0 3 * * 0', async () => {
  try {
    const deletedCount = await systemLogService.cleanOldLogs(30);
    console.log(`🧹 Maintenance: ${deletedCount} anciens logs supprimés`);
    
    await systemLogService.info(
      systemLogService.categories.SYSTEM,
      `Nettoyage automatique des anciens logs`,
      { deleted_count: deletedCount, retention_days: 30 }
    );
  } catch (error) {
    console.error('❌ Erreur lors du nettoyage des logs:', error);
    
    await systemLogService.error(
      systemLogService.categories.SYSTEM,
      'Erreur lors du nettoyage automatique des logs',
      { error: error.message },
      null,
      error
    );
  }
}, {
  timezone: 'Europe/Paris'
});

// Vérification des alertes critiques toutes les heures
cron.schedule('0 * * * *', async () => {
  try {
    const alerts = await systemMonitoringService.checkCriticalAlerts();
    if (alerts.length > 0) {
      console.log(`⚠️  ${alerts.length} alerte(s) critique(s) détectée(s)`);
    }
  } catch (error) {
    console.error('❌ Erreur lors de la vérification des alertes:', error);
  }
}, {
  timezone: 'Europe/Paris'
});

// Configuration des middlewares
// IMPORTANT: Servir les fichiers statiques AVANT Helmet pour éviter les conflits de sécurité
// Servir les fichiers statiques (images uploadées) avec headers CORS
app.use('/uploads', (req, res, next) => {
  // Déterminer l'origine autorisée
  const origin = req.headers.origin;
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:4200';
  const allowedOrigin = (origin && (origin.includes('localhost') || origin.includes('127.0.0.1'))) 
    ? origin 
    : frontendUrl;
  
  // Ajouter les headers CORS pour les fichiers statiques
  res.header('Access-Control-Allow-Origin', allowedOrigin);
  res.header('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  res.header('Access-Control-Allow-Credentials', 'true');
  res.header('Cross-Origin-Resource-Policy', 'cross-origin');
  res.header('Cross-Origin-Embedder-Policy', 'unsafe-none');
  
  // Gérer les requêtes OPTIONS
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  
  next();
}, express.static(path.join(__dirname, '../uploads'), {
  setHeaders: (res, filePath) => {
    // Headers supplémentaires pour les images
    res.setHeader('Cache-Control', 'public, max-age=31536000'); // Cache 1 an
    res.setHeader('X-Content-Type-Options', 'nosniff');
    // S'assurer que le Content-Type est correct
    if (filePath.endsWith('.jpg') || filePath.endsWith('.jpeg')) {
      res.setHeader('Content-Type', 'image/jpeg');
    } else if (filePath.endsWith('.png')) {
      res.setHeader('Content-Type', 'image/png');
    } else if (filePath.endsWith('.webp')) {
      res.setHeader('Content-Type', 'image/webp');
    }
  }
}));

// Servir les fichiers statiques du dossier public (assets, images par défaut, etc.)
app.use('/assets', (req, res, next) => {
  const origin = req.headers.origin;
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:4200';
  const allowedOrigin = (origin && (origin.includes('localhost') || origin.includes('127.0.0.1'))) 
    ? origin 
    : frontendUrl;
  
  res.header('Access-Control-Allow-Origin', allowedOrigin);
  res.header('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.header('Access-Control-Allow-Credentials', 'true');
  res.header('Cross-Origin-Resource-Policy', 'cross-origin');
  
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  
  next();
}, express.static(path.join(__dirname, '../public/assets'), {
  setHeaders: (res, filePath) => {
    res.setHeader('Cache-Control', 'public, max-age=31536000');
    if (filePath.endsWith('.jpg') || filePath.endsWith('.jpeg')) {
      res.setHeader('Content-Type', 'image/jpeg');
    } else if (filePath.endsWith('.png')) {
      res.setHeader('Content-Type', 'image/png');
    }
  }
}));

// Configurer Helmet pour permettre les ressources cross-origin (images)
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  crossOriginEmbedderPolicy: false // Désactiver pour permettre les images
}));

// Middleware XSS Sanitization
const xssSanitizer = require('./middleware/xssSanitizer');
app.use(xssSanitizer);

// Middleware de rate limiting avancé (temporairement désactivé)
// app.use(advancedRateLimitService.applyRateLimit());

// Middleware de logging des requêtes (temporairement désactivé)
// app.use(systemLogService.requestLogger());

// Middleware de monitoring des requêtes (temporairement désactivé)
// app.use(systemMonitoringService.requestCounter());

// Configuration CORS avec whitelist pour la production
const corsOptions = {
  origin: (origin, callback) => {
    // En développement, autoriser toutes les origines
    if (process.env.NODE_ENV === 'development') {
      return callback(null, true);
    }

    // En production, utiliser la whitelist
    const allowedOrigins = process.env.CORS_ALLOWED_ORIGINS 
      ? process.env.CORS_ALLOWED_ORIGINS.split(',').map(o => o.trim())
      : [process.env.FRONTEND_URL || 'http://localhost:3000'];

    // Autoriser les requêtes sans origin (Postman, curl, etc.) en développement
    if (!origin && process.env.NODE_ENV === 'development') {
      return callback(null, true);
    }

    if (allowedOrigins.includes(origin) || !origin) {
      callback(null, true);
    } else {
      console.warn(`⚠️ CORS bloqué pour l'origine: ${origin}`);
      callback(new Error('Non autorisé par CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type', 
    'Authorization', 
    'X-Requested-With', 
    'Accept', 
    'Origin', 
    'X-Currency', 
    'X-Client-Version', 
    'X-Platform', 
    'Accept-Language', 
    'X-CSRF-Token', 
    'X-XSRF-Token',
    'Cache-Control',
    'Pragma',
    'Expires'
  ],
  exposedHeaders: ['X-Total-Count', 'X-Page', 'X-Per-Page'],
  maxAge: 86400 // 24 heures
};

app.use(cors(corsOptions));
app.use(morgan('dev'));

// Parser JSON pour toutes les routes (sauf multipart/form-data)
app.use((req, res, next) => {
  const contentType = req.headers['content-type'] || '';
  
  // Si c'est multipart/form-data, Multer s'en chargera
  if (contentType.includes('multipart/form-data')) {
    return next();
  }
  
  // Sinon, parser en JSON
  express.json({
    limit: '10mb',
    verify: (req, res, buf) => {
      if (req.originalUrl && req.originalUrl.includes('/api/payments/webhook/fedapay')) {
        req.rawBody = buf.toString('utf8');
      }
    }
  })(req, res, next);
});

// Parser urlencoded pour les formulaires HTML classiques
app.use((req, res, next) => {
  const contentType = req.headers['content-type'] || '';
  
  // Si c'est multipart/form-data ou application/json, skip
  if (contentType.includes('multipart/form-data') || contentType.includes('application/json')) {
    return next();
  }
  
  express.urlencoded({ extended: true, limit: '10mb' })(req, res, next);
});

// Configuration spécifique pour les uploads de fichiers
const multer = require('multer');
const upload = multer({
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB
  }
});


// Middleware d'internationalisation
app.use(i18nMiddleware.middleware());

// Middleware de conversion automatique des devises
app.use(currencyMiddleware.autoConvert());

// Route de santé
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Routes
const routes = require('./routes');

// Configuration API avancée
(async () => {
  try {
    // Initialiser les webhooks
    await webhookService.initializeWebhooks();
    
    // Configurer GraphQL
    await GraphQLServer.applyMiddleware(app);
    
    // Configurer la documentation Swagger
    setupSwagger(app);
    
    console.log('✅ Services API avancés initialisés');
  } catch (error) {
    console.error('❌ Erreur initialisation services API:', error);
  }
})();

app.use('/api', routes);
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.url} non trouvée`
  });
});

// Gestion des erreurs
app.use((err, req, res, next) => {
  console.error('❌ Erreur serveur:', err.stack);
  
  // Si l'erreur a déjà un statusCode, l'utiliser
  if (err.statusCode) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      code: err.code || 'SERVER_ERROR'
    });
  }
  
  // Sinon, utiliser le middleware d'erreur standard
  const { errorHandler } = require('./middleware/errorHandler');
  return errorHandler(err, req, res, next);
});

// Initialiser les cron jobs pour les paiements vendeurs
const vendorPayoutJobs = require('./jobs/vendorPayoutJobs');
vendorPayoutJobs.initCronJobs();

// Démarrage du serveur
server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`💬 Socket.io chat service enabled`);
  console.log(`� Scheduled reports service initialized`);
  console.log(`💰 Vendor payout jobs initialized`);
  console.log(`�📚 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log('\n📋 Available endpoints:');
  console.log('  GET  http://localhost:' + PORT + '/health');
  console.log('  POST http://localhost:' + PORT + '/api/auth/register');
  console.log('  POST http://localhost:' + PORT + '/api/auth/login');
  console.log('  GET  http://localhost:' + PORT + '/api/auth/me');
  console.log('  POST http://localhost:' + PORT + '/api/auth/refresh-token');
  console.log('  POST http://localhost:' + PORT + '/api/auth/forgot-password');
  console.log('  POST http://localhost:' + PORT + '/api/auth/reset-password');
  console.log('  POST http://localhost:' + PORT + '/api/auth/change-password');
  console.log('  POST http://localhost:' + PORT + '/api/auth/logout');
  console.log('\n💬 Chat endpoints:');
  console.log('  Socket.io connection: ws://localhost:' + PORT + '/socket.io/');
  console.log('  Events: join_ticket, send_message, typing_start, typing_stop');
  console.log('\n📊 Report endpoints:');
  console.log('  POST http://localhost:' + PORT + '/api/reports/generate');
  console.log('  GET  http://localhost:' + PORT + '/api/reports/history');
  console.log('  POST http://localhost:' + PORT + '/api/reports/scheduled');
  console.log('\n🔒 Security endpoints:');
  console.log('  GET  http://localhost:' + PORT + '/api/security/health/detailed');
  console.log('  GET  http://localhost:' + PORT + '/api/security/dashboard');
  console.log('  GET  http://localhost:' + PORT + '/api/security/logs');
  console.log('\n🖼️ Media endpoints:');
  console.log('  POST http://localhost:' + PORT + '/api/media/upload');
  console.log('  GET  http://localhost:' + PORT + '/api/media');
  console.log('  GET  http://localhost:' + PORT + '/api/media/admin/dashboard');
  console.log('  GET  http://localhost:' + PORT + '/api/media/admin/health');
});

// Initialiser le planificateur de médias
require('./services/mediaScheduler');

// Attacher le service de notifications au io pour accès global
io.vendorNotificationSocket = vendorNotificationSocket;

// Exporter app et io pour utilisation dans les services
module.exports = app;
module.exports.io = io;
module.exports.vendorNotificationSocket = vendorNotificationSocket;
