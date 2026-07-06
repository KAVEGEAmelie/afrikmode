/**
 * Email Queue Service
 * Utilise Bull pour gérer l'envoi asynchrone d'emails
 */

const Queue = require('bull');
const redis = require('../config/redis');
const emailService = require('./emailService');

// Vérifier si Redis est activé
const isRedisEnabled = process.env.REDIS_ENABLED !== 'false';

// Créer la queue d'emails avec Redis uniquement si activé
let emailQueue = null;

if (isRedisEnabled) {
  emailQueue = new Queue('email-queue', {
    redis: {
      host: process.env.REDIS_HOST || 'localhost',
      port: process.env.REDIS_PORT || 6379,
      password: process.env.REDIS_PASSWORD || undefined,
      db: process.env.REDIS_DB || 0
    },
    defaultJobOptions: {
      attempts: 3, // Retry 3 fois en cas d'échec
      backoff: {
        type: 'exponential',
        delay: 5000 // Délai initial de 5 secondes
      },
      removeOnComplete: true, // Supprimer les jobs réussis après 24h
      removeOnFail: false // Garder les jobs échoués pour analyse
    }
  });
} else {
  console.log('⚠️ Email queue désactivée (REDIS_ENABLED=false) - envoi direct');
}

/**
 * Ajouter un email à la queue
 * @param {Object} emailData - Données de l'email
 * @param {string} emailData.to - Destinataire
 * @param {string} emailData.subject - Sujet
 * @param {string} emailData.text - Texte brut
 * @param {string} emailData.html - HTML
 * @param {Object} options - Options du job
 * @returns {Promise<Job>}
 */
async function addEmailToQueue(emailData, options = {}) {
  try {
    // Si Redis désactivé, envoyer directement
    if (!isRedisEnabled || !emailQueue) {
      console.log(`📧 Envoi direct (Redis désactivé): ${emailData.subject}`);
      return await emailService.sendEmail(emailData);
    }

    const job = await emailQueue.add(emailData, {
      priority: options.priority || 10, // 1 = haute priorité, 10 = normale
      delay: options.delay || 0, // Délai avant traitement (ms)
      ...options
    });

    console.log(`📧 Email ajouté à la queue: ${job.id} - ${emailData.subject}`);
    return job;
  } catch (error) {
    console.error('❌ Erreur lors de l\'ajout à la queue:', error);
    throw error;
  }
}

/**
 * Ajouter plusieurs emails à la queue en batch
 * @param {Array<Object>} emails - Tableau d'emails
 * @returns {Promise<Array<Job>>}
 */
async function addBulkEmailsToQueue(emails) {
  try {
    // Si Redis désactivé, envoyer directement
    if (!isRedisEnabled || !emailQueue) {
      console.log(`📧 Envoi batch direct (Redis désactivé): ${emails.length} emails`);
      return await Promise.all(emails.map(email => emailService.sendEmail(email)));
    }

    const jobs = emails.map(email => ({
      data: email,
      opts: {
        priority: email.priority || 10
      }
    }));

    const createdJobs = await emailQueue.addBulk(jobs);
    console.log(`📧 ${createdJobs.length} emails ajoutés à la queue en batch`);
    return createdJobs;
  } catch (error) {
    console.error('❌ Erreur lors de l\'ajout batch:', error);
    throw error;
  }
}

/**
 * Traiter les emails dans la queue
 */
if (emailQueue) {
  emailQueue.process(async (job) => {
    const { to, subject, text, html, from, replyTo, attachments } = job.data;

    console.log(`📨 Traitement de l'email ${job.id}: ${subject}`);

    try {
      // Utiliser le service d'email existant
      await emailService.sendEmail({
        to,
        subject,
        text,
        html,
        from,
        replyTo,
        attachments
      });

      console.log(`✅ Email envoyé avec succès: ${job.id}`);
      return { success: true, emailId: job.id };
    } catch (error) {
      console.error(`❌ Erreur lors de l'envoi de l'email ${job.id}:`, error.message);
      throw error; // Bull va réessayer selon la config
    }
  });
}

/**
 * Event listeners pour le monitoring
 */
if (emailQueue) {
  emailQueue.on('completed', (job, result) => {
    console.log(`✅ Job ${job.id} complété:`, result);
  });

  emailQueue.on('failed', (job, err) => {
    console.error(`❌ Job ${job.id} échoué:`, err.message);

    // Log l'échec en base de données si nécessaire
    // Vous pouvez ajouter une notification admin ici
  });

  emailQueue.on('stalled', (job) => {
    console.warn(`⚠️ Job ${job.id} est bloqué`);
  });

  emailQueue.on('error', (error) => {
    console.error('❌ Erreur dans la queue:', error);
  });
}

/**
 * Obtenir les statistiques de la queue
 * @returns {Promise<Object>}
 */
async function getQueueStats() {
  if (!emailQueue) {
    return { waiting: 0, active: 0, completed: 0, failed: 0, delayed: 0, total: 0 };
  }

  const [waiting, active, completed, failed, delayed] = await Promise.all([
    emailQueue.getWaitingCount(),
    emailQueue.getActiveCount(),
    emailQueue.getCompletedCount(),
    emailQueue.getFailedCount(),
    emailQueue.getDelayedCount()
  ]);

  return {
    waiting,
    active,
    completed,
    failed,
    delayed,
    total: waiting + active + completed + failed + delayed
  };
}

/**
 * Obtenir les jobs en attente
 * @param {number} start - Index de début
 * @param {number} end - Index de fin
 * @returns {Promise<Array>}
 */
async function getWaitingJobs(start = 0, end = 10) {
  if (!emailQueue) return [];
  return await emailQueue.getJobs(['waiting'], start, end);
}

/**
 * Obtenir les jobs actifs
 * @returns {Promise<Array>}
 */
async function getActiveJobs() {
  if (!emailQueue) return [];
  return await emailQueue.getJobs(['active']);
}

/**
 * Obtenir les jobs échoués
 * @param {number} start - Index de début
 * @param {number} end - Index de fin
 * @returns {Promise<Array>}
 */
async function getFailedJobs(start = 0, end = 10) {
  if (!emailQueue) return [];
  return await emailQueue.getJobs(['failed'], start, end);
}

/**
 * Retenter un job échoué
 * @param {string} jobId - ID du job
 * @returns {Promise<Job>}
 */
async function retryFailedJob(jobId) {
  if (!emailQueue) throw new Error('Queue non disponible (Redis désactivé)');
  
  const job = await emailQueue.getJob(jobId);
  if (job) {
    await job.retry();
    console.log(`🔄 Job ${jobId} relancé`);
    return job;
  }
  throw new Error(`Job ${jobId} non trouvé`);
}

/**
 * Nettoyer les jobs terminés
 * @param {number} grace - Période de grâce en ms (par défaut 24h)
 * @returns {Promise<void>}
 */
async function cleanCompletedJobs(grace = 24 * 60 * 60 * 1000) {
  if (!emailQueue) return;
  await emailQueue.clean(grace, 'completed');
  console.log('🧹 Jobs complétés nettoyés');
}

/**
 * Vider complètement la queue (DANGER)
 * @returns {Promise<void>}
 */
async function emptyQueue() {
  if (!emailQueue) return;
  await emailQueue.empty();
  console.log('🗑️ Queue vidée complètement');
}

/**
 * Fermer la queue proprement
 * @returns {Promise<void>}
 */
async function closeQueue() {
  if (!emailQueue) return;
  await emailQueue.close();
  console.log('🔒 Queue fermée');
}

module.exports = {
  emailQueue,
  addEmailToQueue,
  addBulkEmailsToQueue,
  getQueueStats,
  getWaitingJobs,
  getActiveJobs,
  getFailedJobs,
  retryFailedJob,
  cleanCompletedJobs,
  emptyQueue,
  closeQueue
};
