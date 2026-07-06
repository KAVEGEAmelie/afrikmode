/**
 * Validateur de configuration d'environnement
 * Vérifie que toutes les variables critiques sont présentes et sécurisées
 */

const crypto = require('crypto');

class EnvValidator {
  constructor() {
    this.errors = [];
    this.warnings = [];
  }

  /**
   * Valide tous les secrets et configurations critiques
   */
  validate() {
    console.log('🔍 Validation de la configuration d\'environnement...\n');

    // Validation des secrets JWT
    this.validateJWTSecret();
    this.validateRefreshTokenSecret();
    this.validateSessionSecret();

    // Validation de la base de données
    this.validateDatabaseConfig();

    // Validation des secrets de paiement (si en production)
    if (process.env.NODE_ENV === 'production') {
      this.validatePaymentSecrets();
      this.validateEmailConfig();
    }

    // Rapport final
    this.report();
  }

  /**
   * Valide JWT_SECRET
   */
  validateJWTSecret() {
    const secret = process.env.JWT_SECRET;

    if (!secret) {
      this.errors.push('JWT_SECRET manquant');
      return;
    }

    // Vérifier que ce n'est pas un placeholder
    const forbiddenPatterns = [
      'change_in_production',
      'your_secret',
      'your_super_secret',
      'replace_me',
      'todo',
      'example'
    ];

    const hasPlaceholder = forbiddenPatterns.some(pattern =>
      secret.toLowerCase().includes(pattern)
    );

    if (hasPlaceholder) {
      this.errors.push(
        'JWT_SECRET contient un placeholder. Générez une clé forte avec:\n' +
        '  node -e "console.log(require(\'crypto\').randomBytes(64).toString(\'hex\'))"'
      );
      return;
    }

    // Vérifier la longueur minimale (au moins 32 caractères)
    if (secret.length < 32) {
      this.errors.push(
        `JWT_SECRET trop court (${secret.length} caractères). Minimum: 32 caractères`
      );
      return;
    }

    // Vérifier l'entropie (doit être aléatoire)
    if (this.isWeakSecret(secret)) {
      this.warnings.push(
        'JWT_SECRET semble faible. Utilisez une chaîne aléatoire forte'
      );
    }

    console.log('✅ JWT_SECRET valide');
  }

  /**
   * Valide REFRESH_TOKEN_SECRET
   */
  validateRefreshTokenSecret() {
    const secret = process.env.REFRESH_TOKEN_SECRET;

    if (!secret) {
      this.warnings.push('REFRESH_TOKEN_SECRET manquant (optionnel mais recommandé)');
      return;
    }

    if (secret.length < 32) {
      this.warnings.push('REFRESH_TOKEN_SECRET trop court');
      return;
    }

    console.log('✅ REFRESH_TOKEN_SECRET valide');
  }

  /**
   * Valide SESSION_SECRET
   */
  validateSessionSecret() {
    const secret = process.env.SESSION_SECRET;

    if (!secret) {
      this.warnings.push('SESSION_SECRET manquant');
      return;
    }

    if (secret.length < 32 || secret.includes('your_session_secret')) {
      this.warnings.push('SESSION_SECRET faible ou placeholder');
      return;
    }

    console.log('✅ SESSION_SECRET valide');
  }

  /**
   * Valide la configuration base de données
   */
  validateDatabaseConfig() {
    const required = ['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];
    const missing = required.filter(key => !process.env[key]);

    if (missing.length > 0) {
      this.errors.push(`Variables DB manquantes: ${missing.join(', ')}`);
      return;
    }

    // Vérifier que le mot de passe n'est pas trop simple en production
    if (process.env.NODE_ENV === 'production') {
      const password = process.env.DB_PASSWORD;
      if (password.length < 12) {
        this.errors.push('DB_PASSWORD trop court pour la production (min 12 caractères)');
      }

      // Vérifier que ce n'est pas un mot de passe courant
      const weakPasswords = ['password', 'admin', 'root', 'postgres', 'amelie', '123456'];
      if (weakPasswords.includes(password.toLowerCase())) {
        this.errors.push('DB_PASSWORD trop faible (mot de passe courant détecté)');
      }
    }

    console.log('✅ Configuration base de données présente');
  }

  /**
   * Valide les secrets de paiement en production
   */
  validatePaymentSecrets() {
    const paymentProviders = [
      { name: 'STRIPE', keys: ['STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET'] },
      { name: 'PAYPAL', keys: ['PAYPAL_CLIENT_ID', 'PAYPAL_CLIENT_SECRET'] },
      { name: 'TMONEY', keys: ['TMONEY_SECRET_KEY'] },
      { name: 'ORANGE_MONEY', keys: ['ORANGE_MONEY_CLIENT_SECRET'] },
      { name: 'MTN_MONEY', keys: ['MTN_MONEY_API_KEY'] }
    ];

    paymentProviders.forEach(provider => {
      const hasAnyKey = provider.keys.some(key => process.env[key]);

      if (hasAnyKey) {
        const missingKeys = provider.keys.filter(key => !process.env[key]);
        if (missingKeys.length > 0) {
          this.warnings.push(
            `${provider.name}: Clés manquantes: ${missingKeys.join(', ')}`
          );
        }

        // Vérifier que ce ne sont pas des placeholders
        provider.keys.forEach(key => {
          const value = process.env[key];
          if (value && (value.includes('your_') || value.includes('test_'))) {
            this.errors.push(
              `${key} contient un placeholder - Configurez avec vos vraies clés de production`
            );
          }
        });
      }
    });
  }

  /**
   * Valide la configuration email
   */
  validateEmailConfig() {
    const required = ['MAIL_HOST', 'MAIL_PORT', 'MAIL_USER', 'MAIL_PASS'];
    const missing = required.filter(key => !process.env[key]);

    if (missing.length > 0) {
      this.warnings.push(`Configuration email incomplète: ${missing.join(', ')}`);
    }
  }

  /**
   * Détecte si un secret est faible (peu d'entropie)
   */
  isWeakSecret(secret) {
    // Vérifier si c'est un mot du dictionnaire
    if (/^[a-z]+$/i.test(secret)) {
      return true;
    }

    // Vérifier si c'est une séquence répétitive
    if (/(.)\1{5,}/.test(secret)) {
      return true;
    }

    // Vérifier si c'est une séquence simple (123456, abcdef, etc.)
    const simplePatterns = [
      '123456', 'abcdef', 'qwerty', '111111', 'password'
    ];

    return simplePatterns.some(pattern =>
      secret.toLowerCase().includes(pattern)
    );
  }

  /**
   * Affiche le rapport de validation
   */
  report() {
    console.log('\n' + '='.repeat(60));

    if (this.errors.length === 0 && this.warnings.length === 0) {
      console.log('✅ Configuration valide - Aucun problème détecté\n');
      return;
    }

    // Afficher les erreurs critiques
    if (this.errors.length > 0) {
      console.log('❌ ERREURS CRITIQUES:\n');
      this.errors.forEach((error, i) => {
        console.log(`  ${i + 1}. ${error}`);
      });
      console.log('');
    }

    // Afficher les avertissements
    if (this.warnings.length > 0) {
      console.log('⚠️  AVERTISSEMENTS:\n');
      this.warnings.forEach((warning, i) => {
        console.log(`  ${i + 1}. ${warning}`);
      });
      console.log('');
    }

    console.log('='.repeat(60) + '\n');

    // Arrêter le serveur si erreurs critiques en production
    if (this.errors.length > 0 && process.env.NODE_ENV === 'production') {
      console.error('🛑 Impossible de démarrer en production avec des erreurs de configuration\n');
      process.exit(1);
    }

    // Avertir en développement
    if (this.errors.length > 0 && process.env.NODE_ENV === 'development') {
      console.warn('⚠️  Corrigez ces erreurs avant de passer en production\n');
    }
  }

  /**
   * Génère des secrets aléatoires pour l'initialisation
   */
  static generateSecrets() {
    console.log('🔑 Génération de secrets sécurisés:\n');
    console.log('Ajoutez ces valeurs à votre fichier .env:\n');
    console.log(`JWT_SECRET=${crypto.randomBytes(64).toString('hex')}`);
    console.log(`REFRESH_TOKEN_SECRET=${crypto.randomBytes(64).toString('hex')}`);
    console.log(`SESSION_SECRET=${crypto.randomBytes(64).toString('hex')}`);
    console.log('');
  }
}

module.exports = EnvValidator;
