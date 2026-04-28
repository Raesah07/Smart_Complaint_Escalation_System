const express = require('express');
const cron = require('node-cron');
const SLATracking = require('../models/SLATracking');
const auth = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');
const { evaluateSlaAndEscalate } = require('../utils/slaChecker');

const router = express.Router();
let isCronInitialized = false;

router.get('/records', auth, requireRole('admin'), async (_req, res, next) => {
  try {
    const records = await SLATracking.find()
      .populate({
        path: 'complaintId',
        select: 'title issueType status createdAt',
      })
      .sort({ deadline: 1 })
      .lean();

    res.json(records);
  } catch (error) {
    next(error);
  }
});

const initSlaCron = () => {
  if (isCronInitialized) {
    return;
  }

  cron.schedule('0 * * * *', async () => {
    try {
      const result = await evaluateSlaAndEscalate();
      console.log(`[SLA] Checked ${result.checked} records and escalated ${result.escalated} complaints.`);
    } catch (error) {
      console.error('[SLA] Cron job failed:', error.message);
    }
  });

  isCronInitialized = true;
};

module.exports = { router, initSlaCron };

