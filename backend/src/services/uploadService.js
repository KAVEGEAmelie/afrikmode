const multer = require('multer');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs').promises;
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

/**
 * Configuration des types de fichiers autorisés
 */
const ALLOWED_IMAGE_TYPES = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif'
};

const ALLOWED_DOCUMENT_TYPES = {
  'application/pdf': 'pdf',
  'application/msword': 'doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx'
};

/**
 * Configuration de stockage local
 */
const localStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    let uploadPath = 'uploads/temp/';

    // Déterminer le dossier selon le type de fichier
    if (file.fieldname === 'avatar') {
      uploadPath = 'uploads/users/';
    } else if (file.fieldname === 'logo' || file.fieldname === 'banner') {
      uploadPath = 'uploads/stores/';
    } else if (file.fieldname === 'product_images' || file.fieldname === 'images') {
      uploadPath = 'uploads/products/';
    } else if (file.fieldname === 'category_image') {
      uploadPath = 'uploads/categories/';
    }

    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    // Générer un nom de fichier unique
    const fileExtension = path.extname(file.originalname).toLowerCase();
    const fileName = `${uuidv4()}${fileExtension}`;
    cb(null, fileName);
  }
});

/**
 * Configuration de stockage en mémoire (pour traitement)
 */
const memoryStorage = multer.memoryStorage();

/**
 * Filtre pour valider les types de fichiers
 */
const fileFilter = (req, file, cb) => {
  const isImage = ALLOWED_IMAGE_TYPES.hasOwnProperty(file.mimetype);
  const isDocument = ALLOWED_DOCUMENT_TYPES.hasOwnProperty(file.mimetype);
  
  if (isImage || isDocument) {
    cb(null, true);
  } else {
    cb(new Error(`Type de fichier non autorisé: ${file.mimetype}`), false);
  }
};

/**
 * Configuration Multer pour upload local
 */
const uploadLocal = multer({
  storage: localStorage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024, // 10MB par défaut
    files: 10, // Maximum 10 fichiers
    fieldSize: 10 * 1024 * 1024, // 10MB pour les champs texte (description longue)
    fields: 50, // Nombre maximum de champs texte
    headerPairs: 2000 // Augmenter la limite des headers
  },
  fileFilter: fileFilter
});

/**
 * Configuration Multer pour upload en mémoire (traitement d'images)
 * preservePath: true permet de préserver les chemins des fichiers
 */
const uploadMemory = multer({
  storage: memoryStorage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024,
    files: 10,
    fieldSize: 10 * 1024 * 1024, // 10MB pour les champs texte (description longue)
    fields: 50 // Nombre maximum de champs texte
  },
  fileFilter: fileFilter
  // Multer parse automatiquement TOUS les champs texte du FormData dans req.body
  // Les champs de fichiers vont dans req.files, les champs texte dans req.body
});

/**
 * Service de traitement des images avec Sharp
 */
const imageProcessor = {
  /**
   * Redimensionner et optimiser une image
   */
  processImage: async (buffer, options = {}) => {
    const {
      width = 800,
      height = 600,
      quality = 80,
      format = 'jpeg',
      fit = 'cover'
    } = options;

    try {
      const processedBuffer = await sharp(buffer)
        .resize(width, height, { 
          fit: fit,
          position: 'center',
          background: { r: 255, g: 255, b: 255, alpha: 1 }
        })
        .toFormat(format, { 
          quality: quality,
          progressive: true,
          mozjpeg: true
        })
        .toBuffer();

      return processedBuffer;
    } catch (error) {
      console.error('Erreur traitement image:', error);
      throw new Error('Impossible de traiter l\'image');
    }
  },

  /**
   * Créer plusieurs tailles d'une image
   */
  createVariants: async (buffer, baseName, outputDir) => {
    const variants = {
      thumbnail: { width: 150, height: 150, fit: 'cover' },
      small: { width: 300, height: 300, fit: 'cover' },
      medium: { width: 600, height: 600, fit: 'inside' },
      large: { width: 1200, height: 1200, fit: 'inside' }
    };

    const results = {};

    for (const [variantName, options] of Object.entries(variants)) {
      try {
        const processedBuffer = await imageProcessor.processImage(buffer, options);
        const fileName = `${baseName}_${variantName}.jpg`;
        const filePath = path.join(outputDir, fileName);
        
        await fs.writeFile(filePath, processedBuffer);
        results[variantName] = fileName;
      } catch (error) {
        console.error(`Erreur création variant ${variantName}:`, error);
      }
    }

    return results;
  },

  /**
   * Extraire les métadonnées d'une image
   */
  getMetadata: async (buffer) => {
    try {
      const metadata = await sharp(buffer).metadata();
      return {
        width: metadata.width,
        height: metadata.height,
        format: metadata.format,
        size: metadata.size,
        channels: metadata.channels,
        hasAlpha: metadata.hasAlpha
      };
    } catch (error) {
      console.error('Erreur extraction métadonnées:', error);
      return null;
    }
  }
};

/**
 * Service d'upload unifié
 */
const uploadService = {
  /**
   * Upload d'image utilisateur (avatar)
   */
  uploadUserAvatar: uploadMemory.single('avatar'),

  /**
   * Upload d'images de boutique (logo, bannière)
   */
  uploadStoreImages: uploadMemory.fields([
    { name: 'logo', maxCount: 1 },
    { name: 'banner', maxCount: 1 }
  ]),

  /**
   * Upload pour création de boutique (documents + images optionnels)
   */
  uploadStoreCreation: uploadMemory.fields([
    { name: 'logo', maxCount: 1 },
    { name: 'banner', maxCount: 1 },
    { name: 'idCard', maxCount: 1 },
    { name: 'proofOfAddress', maxCount: 1 },
    { name: 'businessCertificate', maxCount: 1 }
  ]),

  /**
   * Upload d'images de produit
   */
  uploadProductImages: uploadMemory.array('product_images', 8),

  /**
   * Upload d'image de catégorie
   */
  uploadCategoryImage: uploadMemory.single('category_image'),

  /**
   * Upload de documents
   */
  uploadDocuments: uploadLocal.array('documents', 5),

  /**
   * Traiter et sauvegarder un avatar utilisateur
   */
  processUserAvatar: async (file, userId) => {
    if (!file || !file.buffer) {
      throw new Error('Fichier avatar manquant');
    }

    try {
      const outputDir = 'uploads/users/';
      const baseName = `avatar_${userId}_${Date.now()}`;
      
      // Créer le dossier s'il n'existe pas
      await fs.mkdir(outputDir, { recursive: true });
      
      // Traiter l'image principale (carré, 300x300)
      const processedBuffer = await imageProcessor.processImage(file.buffer, {
        width: 300,
        height: 300,
        fit: 'cover',
        quality: 85
      });
      
      const fileName = `${baseName}.jpg`;
      const filePath = path.join(outputDir, fileName);
      
      await fs.writeFile(filePath, processedBuffer);
      
      // Convertir les backslashes Windows en forward slashes pour l'URL
      const urlPath = filePath.replace(/\\/g, '/');
      
      // S'assurer que l'URL ne commence pas par un double slash
      const cleanUrlPath = urlPath.startsWith('/') ? urlPath.substring(1) : urlPath;
      
      const baseUrl = process.env.UPLOADS_URL || process.env.BASE_URL || 'http://localhost:3001';
      const fullUrl = `${baseUrl}/${cleanUrlPath}`;
      
      console.log('📸 Avatar traité:');
      console.log('  - Fichier:', fileName);
      console.log('  - Chemin:', filePath);
      console.log('  - URL complète:', fullUrl);
      
      return {
        fileName,
        originalName: file.originalname,
        path: `/${urlPath}`,
        url: fullUrl,
        size: processedBuffer.length
      };
      
    } catch (error) {
      console.error('Erreur traitement avatar:', error);
      throw new Error('Impossible de traiter l\'avatar');
    }
  },

  /**
   * Traiter et sauvegarder les documents de candidature boutique
   * @param {Object} files - Fichiers uploadés depuis req.files
   * @param {string} identifier - Identifiant unique (storeId, applicationNumber, ou userId temporaire)
   */
  processStoreDocuments: async (files, identifier) => {
    const results = {};
    
    try {
      const outputDir = 'uploads/stores/documents/';
      await fs.mkdir(outputDir, { recursive: true });
      
      // Traiter la pièce d'identité
      if (files.idCard && files.idCard[0]) {
        const file = files.idCard[0];
        const extension = path.extname(file.originalname).toLowerCase();
        const fileName = `idCard_${identifier}_${Date.now()}${extension}`;
        const filePath = path.join(outputDir, fileName);
        
        // Si c'est une image, la traiter avec Sharp
        if (file.mimetype.startsWith('image/')) {
          const processedBuffer = await imageProcessor.processImage(file.buffer, {
            width: 1200,
            height: 1200,
            fit: 'inside',
            quality: 90
          });
          await fs.writeFile(filePath, processedBuffer);
        } else {
          // Sinon, sauvegarder tel quel (PDF)
          await fs.writeFile(filePath, file.buffer);
        }
        
        const urlPath = filePath.replace(/\\/g, '/');
        const cleanUrlPath = urlPath.startsWith('/') ? urlPath.substring(1) : urlPath;
        const baseUrl = process.env.UPLOADS_URL || process.env.BASE_URL || 'http://localhost:3001';
        
        results.idCard = {
          fileName,
          url: `${baseUrl}/${cleanUrlPath}`,
          path: `/${cleanUrlPath}`
        };
      }
      
      // Traiter la preuve d'adresse
      if (files.proofOfAddress && files.proofOfAddress[0]) {
        const file = files.proofOfAddress[0];
        const extension = path.extname(file.originalname).toLowerCase();
        const fileName = `proofOfAddress_${identifier}_${Date.now()}${extension}`;
        const filePath = path.join(outputDir, fileName);
        
        if (file.mimetype.startsWith('image/')) {
          const processedBuffer = await imageProcessor.processImage(file.buffer, {
            width: 1200,
            height: 1200,
            fit: 'inside',
            quality: 90
          });
          await fs.writeFile(filePath, processedBuffer);
        } else {
          await fs.writeFile(filePath, file.buffer);
        }
        
        const urlPath = filePath.replace(/\\/g, '/');
        const cleanUrlPath = urlPath.startsWith('/') ? urlPath.substring(1) : urlPath;
        const baseUrl = process.env.UPLOADS_URL || process.env.BASE_URL || 'http://localhost:3001';
        
        results.proofOfAddress = {
          fileName,
          url: `${baseUrl}/${cleanUrlPath}`,
          path: `/${cleanUrlPath}`
        };
      }
      
      // Traiter le certificat d'entreprise
      if (files.businessCertificate && files.businessCertificate[0]) {
        const file = files.businessCertificate[0];
        const extension = path.extname(file.originalname).toLowerCase();
        const fileName = `businessCertificate_${identifier}_${Date.now()}${extension}`;
        const filePath = path.join(outputDir, fileName);
        
        if (file.mimetype.startsWith('image/')) {
          const processedBuffer = await imageProcessor.processImage(file.buffer, {
            width: 1200,
            height: 1200,
            fit: 'inside',
            quality: 90
          });
          await fs.writeFile(filePath, processedBuffer);
        } else {
          await fs.writeFile(filePath, file.buffer);
        }
        
        const urlPath = filePath.replace(/\\/g, '/');
        const cleanUrlPath = urlPath.startsWith('/') ? urlPath.substring(1) : urlPath;
        const baseUrl = process.env.UPLOADS_URL || process.env.BASE_URL || 'http://localhost:3001';
        
        results.businessCertificate = {
          fileName,
          url: `${baseUrl}/${cleanUrlPath}`,
          path: `/${cleanUrlPath}`
        };
      }
      
      return results;
      
    } catch (error) {
      console.error('Erreur traitement documents boutique:', error);
      throw new Error('Impossible de traiter les documents');
    }
  },

  /**
   * Traiter et sauvegarder les images de boutique
   */
  processStoreImages: async (files, storeId) => {
    const results = {};
    
    try {
      const outputDir = 'uploads/stores/';
      await fs.mkdir(outputDir, { recursive: true });
      
      // Traiter le logo
      if (files.logo && files.logo[0]) {
        const logoBuffer = await imageProcessor.processImage(files.logo[0].buffer, {
          width: 200,
          height: 200,
          fit: 'contain',
          quality: 90
        });
        
        const logoFileName = `logo_${storeId}_${Date.now()}.jpg`;
        const logoPath = path.join(outputDir, logoFileName);
        
        await fs.writeFile(logoPath, logoBuffer);
        
        results.logo = {
          fileName: logoFileName,
          path: `/${logoPath}`,
          url: `${process.env.UPLOADS_URL || process.env.BASE_URL || 'http://localhost:5000'}/${logoPath}`
        };
      }
      
      // Traiter la bannière
      if (files.banner && files.banner[0]) {
        const bannerBuffer = await imageProcessor.processImage(files.banner[0].buffer, {
          width: 1200,
          height: 400,
          fit: 'cover',
          quality: 85
        });
        
        const bannerFileName = `banner_${storeId}_${Date.now()}.jpg`;
        const bannerPath = path.join(outputDir, bannerFileName);
        
        await fs.writeFile(bannerPath, bannerBuffer);
        
        results.banner = {
          fileName: bannerFileName,
          path: `/${bannerPath}`,
          url: `${process.env.UPLOADS_URL || process.env.BASE_URL || 'http://localhost:5000'}/${bannerPath}`
        };
      }
      
      return results;
      
    } catch (error) {
      console.error('Erreur traitement images boutique:', error);
      throw new Error('Impossible de traiter les images de boutique');
    }
  },

  /**
   * Traiter et sauvegarder les images de produit
   */
  processProductImages: async (files, productId) => {
    if (!files || files.length === 0) {
      return [];
    }

    try {
      const outputDir = 'uploads/products/';
      await fs.mkdir(outputDir, { recursive: true });
      
      const results = [];
      
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const baseName = `product_${productId}_${Date.now()}_${i}`;
        
        // Créer les variants de l'image
        const variants = await imageProcessor.createVariants(file.buffer, baseName, outputDir);
        
        // Créer l'image principale
        const mainBuffer = await imageProcessor.processImage(file.buffer, {
          width: 800,
          height: 800,
          fit: 'inside',
          quality: 85
        });
        
        const mainFileName = `${baseName}.jpg`;
        const mainPath = path.join(outputDir, mainFileName);
        
        await fs.writeFile(mainPath, mainBuffer);
        
        results.push({
          original: {
            fileName: mainFileName,
            path: `/${mainPath}`,
            url: `${process.env.UPLOADS_URL || process.env.BASE_URL || 'http://localhost:5000'}/${mainPath}`
          },
          variants: Object.keys(variants).reduce((acc, variant) => {
            acc[variant] = {
              fileName: variants[variant],
              url: `${process.env.UPLOADS_URL || process.env.BASE_URL || 'http://localhost:5000'}/uploads/products/${variants[variant]}`
            };
            return acc;
          }, {}),
          metadata: await imageProcessor.getMetadata(file.buffer)
        });
      }
      
      return results;
      
    } catch (error) {
      console.error('Erreur traitement images produit:', error);
      throw new Error('Impossible de traiter les images de produit');
    }
  },

  /**
   * Supprimer un fichier
   */
  deleteFile: async (filePath) => {
    try {
      await fs.unlink(filePath);
      console.log(`✅ Fichier supprimé: ${filePath}`);
      return true;
    } catch (error) {
      console.error(`❌ Erreur suppression fichier ${filePath}:`, error);
      return false;
    }
  },

  /**
   * Nettoyer les fichiers temporaires anciens
   */
  cleanupTempFiles: async (maxAge = 24 * 60 * 60 * 1000) => { // 24h par défaut
    try {
      const tempDir = 'uploads/temp/';
      const files = await fs.readdir(tempDir);
      const now = Date.now();
      
      let deletedCount = 0;
      
      for (const file of files) {
        const filePath = path.join(tempDir, file);
        const stats = await fs.stat(filePath);
        
        if (now - stats.mtime.getTime() > maxAge) {
          await fs.unlink(filePath);
          deletedCount++;
        }
      }
      
      console.log(`✅ Nettoyage terminé: ${deletedCount} fichiers temporaires supprimés`);
      return deletedCount;
      
    } catch (error) {
      console.error('❌ Erreur nettoyage fichiers temporaires:', error);
      return 0;
    }
  }
};

/**
 * Middleware d'upload avec gestion d'erreur
 */
const uploadMiddleware = (uploadType) => {
  return (req, res, next) => {
    const contentType = req.headers['content-type'] || '';
    
    // Si c'est du JSON (pas de fichiers), on skip Multer
    if (contentType.includes('application/json')) {
      console.log('📤 JSON détecté, skip Multer');
      return next();
    }
    
    // Debug: Log avant parsing Multer
    console.log('📤 Avant Multer - Content-Type:', contentType);
    console.log('📤 Avant Multer - Method:', req.method);
    console.log('📤 Avant Multer - Path:', req.path);
    console.log('📤 Avant Multer - Body keys:', Object.keys(req.body || {}));
    
    // Si c'est multipart/form-data, utiliser Multer
    uploadType(req, res, (error) => {
      // Debug: Log après parsing Multer
      console.log('📥 Après Multer - Body keys:', Object.keys(req.body || {}));
      console.log('📥 Après Multer - Body sample:', {
        name: req.body?.name || 'MANQUANT',
        description: req.body?.description ? req.body.description.substring(0, 50) + '...' : 'MANQUANT',
        city: req.body?.city || 'MANQUANT',
        address: req.body?.address || 'MANQUANT'
      });
      console.log('📥 Après Multer - Files:', req.files ? Object.keys(req.files) : 'no files');
      
      if (error instanceof multer.MulterError) {
        console.error('❌ Erreur Multer:', error.code, error.message);
        if (error.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({
            success: false,
            error: 'Fichier trop volumineux',
            code: 'FILE_TOO_LARGE',
            maxSize: process.env.MAX_FILE_SIZE || '5MB'
          });
        }
        if (error.code === 'LIMIT_FILE_COUNT') {
          return res.status(400).json({
            success: false,
            error: 'Trop de fichiers',
            code: 'TOO_MANY_FILES'
          });
        }
        if (error.code === 'LIMIT_UNEXPECTED_FILE') {
          return res.status(400).json({
            success: false,
            error: 'Champ de fichier inattendu',
            code: 'UNEXPECTED_FIELD'
          });
        }
      }
      
      if (error) {
        console.error('❌ Erreur upload:', error.message);
        return res.status(400).json({
          success: false,
          error: error.message,
          code: 'UPLOAD_ERROR'
        });
      }
      
      next();
    });
  };
};

module.exports = {
  uploadService,
  uploadMiddleware,
  imageProcessor,
  uploadLocal,
  uploadMemory,
  ALLOWED_IMAGE_TYPES,
  ALLOWED_DOCUMENT_TYPES
};