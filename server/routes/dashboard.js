const express = require('express');
const Complaint = require('../models/Complaint');
const Department = require('../models/Department');
const Escalation = require('../models/Escalation');
const SLATracking = require('../models/SLATracking');
const User = require('../models/User');
const auth = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');

const router = express.Router();

const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const normalizeStatusCounts = (rows) => {
  const base = {
    Registered: 0,
    'In Progress': 0,
    Resolved: 0,
    Escalated: 0,
  };

  rows.forEach((row) => {
    base[row._id] = row.count;
  });

  return Object.entries(base).map(([name, value]) => ({ name, value }));
};

const loadChartData = async () => {
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const [statusCounts, departmentCounts, issueTypeCounts, slaCounts, monthlyTrend] = await Promise.all([
    Complaint.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Complaint.aggregate([
      {
        $lookup: {
          from: 'departments',
          localField: 'departmentId',
          foreignField: '_id',
          as: 'department',
        },
      },
      {
        $unwind: {
          path: '$department',
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $group: {
          _id: { $ifNull: ['$department.departmentName', 'Unassigned'] },
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]),
    Complaint.aggregate([
      {
        $group: {
          _id: '$issueType',
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]),
    SLATracking.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Complaint.aggregate([
      {
        $match: {
          createdAt: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          total: { $sum: 1 },
          resolved: {
            $sum: {
              $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0],
            },
          },
        },
      },
      {
        $sort: {
          '_id.year': 1,
          '_id.month': 1,
        },
      },
    ]),
  ]);

  return {
    byStatus: normalizeStatusCounts(statusCounts),
    byDepartment: departmentCounts.map((row) => ({ name: row._id, value: row.count })),
    byIssueType: issueTypeCounts.map((row) => ({ name: row._id, value: row.count })),
    sla: slaCounts.map((row) => ({ name: row._id, value: row.count })),
    monthlyTrend: monthlyTrend.map((row) => ({
      month: `${monthNames[row._id.month - 1]} ${row._id.year}`,
      total: row.total,
      resolved: row.resolved,
    })),
  };
};

router.get('/public', async (_req, res, next) => {
  try {
    const [totalComplaints, resolvedComplaints, escalatedComplaints, charts, recentComplaints] =
      await Promise.all([
        Complaint.countDocuments(),
        Complaint.countDocuments({ status: 'Resolved' }),
        Complaint.countDocuments({ status: 'Escalated' }),
        loadChartData(),
        Complaint.find()
          .select('title issueType status location createdAt')
          .sort({ createdAt: -1 })
          .limit(5)
          .lean(),
      ]);

    const resolutionRate = totalComplaints ? Math.round((resolvedComplaints / totalComplaints) * 100) : 0;

    res.json({
      totals: {
        totalComplaints,
        resolvedComplaints,
        escalatedComplaints,
        resolutionRate,
      },
      ...charts,
      recentComplaints,
    });
  } catch (error) {
    next(error);
  }
});

router.get('/stats', auth, requireRole('admin'), async (_req, res, next) => {
  try {
    const [totalComplaints, totalUsers, totalDepartments, totalEscalations, charts, recentComplaints] =
      await Promise.all([
        Complaint.countDocuments(),
        User.countDocuments(),
        Department.countDocuments(),
        Escalation.countDocuments(),
        loadChartData(),
        Complaint.find()
          .populate('departmentId', 'departmentName')
          .populate('userId', 'name email role')
          .sort({ createdAt: -1 })
          .limit(8)
          .lean(),
      ]);

    const statusMap = charts.byStatus.reduce((accumulator, item) => {
      accumulator[item.name] = item.value;
      return accumulator;
    }, {});

    res.json({
      totals: {
        totalComplaints,
        totalUsers,
        totalDepartments,
        totalEscalations,
        resolvedComplaints: statusMap.Resolved || 0,
        registeredComplaints: statusMap.Registered || 0,
        inProgressComplaints: statusMap['In Progress'] || 0,
        escalatedComplaints: statusMap.Escalated || 0,
      },
      ...charts,
      recentComplaints,
    });
  } catch (error) {
    next(error);
  }
});

router.get('/escalations', auth, requireRole('admin'), async (_req, res, next) => {
  try {
    const escalations = await Escalation.find()
      .populate('complaintId', 'title issueType status createdAt')
      .populate('escalatedTo', 'name email role')
      .sort({ escalatedAt: -1 })
      .lean();

    res.json(escalations);
  } catch (error) {
    next(error);
  }
});

module.exports = router;

