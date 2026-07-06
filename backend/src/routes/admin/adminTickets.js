const express = require('express');
const router = express.Router();
const {
  getTickets,
  getTicketDetails,
  updateTicketStatus,
  assignTicket,
  replyToTicket,
  getTicketStats
} = require('../../controllers/adminTicketController');
const { requireAuth, requireAdminRole } = require('../../middleware/auth');

router.get('/stats', requireAuth, requireAdminRole, getTicketStats);
router.get('/', requireAuth, requireAdminRole, getTickets);
router.get('/:id', requireAuth, requireAdminRole, getTicketDetails);
router.put('/:id/status', requireAuth, requireAdminRole, updateTicketStatus);
router.put('/:id/assign', requireAuth, requireAdminRole, assignTicket);
router.post('/:id/reply', requireAuth, requireAdminRole, replyToTicket);

module.exports = router;
