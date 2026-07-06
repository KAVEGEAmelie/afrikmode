/**
 * Admin Email Queue Controller
 * Permet aux admins de surveiller et gérer la queue d'emails
 */

const { successResponse } = require('../../utils/responseHandler');
const { AppError } = require('../../utils/AppError');
const {
  getQueueStats,
  getWaitingJobs,
  getActiveJobs,
  getFailedJobs,
  retryFailedJob,
  cleanCompletedJobs,
  emptyQueue
} = require('../../services/emailQueueService');

/**
 * @desc    Get email queue statistics
 * @route   GET /api/admin/email-queue/stats
 * @access  Private/Admin
 */
exports.getEmailQueueStats = async (req, res, next) => {
  try {
    const stats = await getQueueStats();

    successResponse(res, { stats }, 'Email queue stats retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get waiting jobs
 * @route   GET /api/admin/email-queue/waiting
 * @access  Private/Admin
 */
exports.getWaitingEmailJobs = async (req, res, next) => {
  try {
    const { start = 0, end = 10 } = req.query;
    const jobs = await getWaitingJobs(parseInt(start), parseInt(end));

    const formattedJobs = jobs.map(job => ({
      id: job.id,
      data: job.data,
      timestamp: job.timestamp,
      processedOn: job.processedOn,
      finishedOn: job.finishedOn,
      attemptsMade: job.attemptsMade
    }));

    successResponse(res, { jobs: formattedJobs }, 'Waiting jobs retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get active jobs
 * @route   GET /api/admin/email-queue/active
 * @access  Private/Admin
 */
exports.getActiveEmailJobs = async (req, res, next) => {
  try {
    const jobs = await getActiveJobs();

    const formattedJobs = jobs.map(job => ({
      id: job.id,
      data: job.data,
      timestamp: job.timestamp,
      processedOn: job.processedOn,
      attemptsMade: job.attemptsMade
    }));

    successResponse(res, { jobs: formattedJobs }, 'Active jobs retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get failed jobs
 * @route   GET /api/admin/email-queue/failed
 * @access  Private/Admin
 */
exports.getFailedEmailJobs = async (req, res, next) => {
  try {
    const { start = 0, end = 10 } = req.query;
    const jobs = await getFailedJobs(parseInt(start), parseInt(end));

    const formattedJobs = jobs.map(job => ({
      id: job.id,
      data: job.data,
      failedReason: job.failedReason,
      stacktrace: job.stacktrace,
      timestamp: job.timestamp,
      processedOn: job.processedOn,
      finishedOn: job.finishedOn,
      attemptsMade: job.attemptsMade
    }));

    successResponse(res, { jobs: formattedJobs }, 'Failed jobs retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Retry a failed job
 * @route   POST /api/admin/email-queue/retry/:jobId
 * @access  Private/Admin
 */
exports.retryEmailJob = async (req, res, next) => {
  try {
    const { jobId } = req.params;

    const job = await retryFailedJob(jobId);

    successResponse(res, { job: { id: job.id, status: 'retried' } }, 'Job retried successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Clean completed jobs
 * @route   POST /api/admin/email-queue/clean
 * @access  Private/Admin
 */
exports.cleanEmailQueue = async (req, res, next) => {
  try {
    const { grace = 86400000 } = req.body; // Par défaut 24h

    await cleanCompletedJobs(parseInt(grace));

    successResponse(res, null, 'Completed jobs cleaned successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Empty the entire queue (DANGER)
 * @route   DELETE /api/admin/email-queue/empty
 * @access  Private/Admin
 */
exports.emptyEmailQueue = async (req, res, next) => {
  try {
    const { confirm } = req.body;

    if (confirm !== 'YES_DELETE_ALL') {
      throw new AppError('Please confirm deletion by sending { confirm: "YES_DELETE_ALL" }', 400);
    }

    await emptyQueue();

    successResponse(res, null, 'Email queue emptied successfully');
  } catch (error) {
    next(error);
  }
};
