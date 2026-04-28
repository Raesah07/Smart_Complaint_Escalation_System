const express = require('express');
const Complaint = require('../models/Complaint');
const Department = require('../models/Department');
const Escalation = require('../models/Escalation');
const SLATracking = require('../models/SLATracking');
const auth = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');
const upload = require('../middleware/upload');
const {
  createSlaRecord,
  escalateComplaint,
  getAdminUsers,
  notifyUsers,
  resolveDepartmentForIssue,
  updateSlaStatus,
} = require('../utils/slaChecker');

const router = express.Router();

const buildComplaintQuery = (user, query) => {
  const filters = {};

  if (user.role === 'citizen') {
    filters.userId = user._id;
  }

  if (user.role === 'officer') {
    const departmentId = user.department?._id || user.department;

    if (!departmentId) {
      return null;
    }

    filters.departmentId = departmentId;
  }

  if (query.status) {
    filters.status = query.status;
  }

  if (query.issueType) {
    filters.issueType = query.issueType;
  }

  if (query.departmentId) {
    filters.departmentId = query.departmentId;
  }

  if (query.search) {
    const pattern = new RegExp(query.search, 'i');
    filters.$or = [{ title: pattern }, { description: pattern }, { location: pattern }];
  }

  return filters;
};

const canAccessComplaint = (user, complaint) => {
  if (user.role === 'admin') {
    return true;
  }

  if (user.role === 'citizen') {
    return String(complaint.userId?._id || complaint.userId) === String(user._id);
  }

  if (user.role === 'officer') {
    const officerDepartmentId = String(user.department?._id || user.department || '');
    return officerDepartmentId && String(complaint.departmentId?._id || complaint.departmentId) === officerDepartmentId;
  }

  return false;
};

const enrichComplaints = async (complaints) => {
  const complaintIds = complaints.map((complaint) => complaint._id);

  if (!complaintIds.length) {
    return [];
  }

  const [slaRecords, escalations] = await Promise.all([
    SLATracking.find({ complaintId: { $in: complaintIds } }).lean(),
    Escalation.find({ complaintId: { $in: complaintIds } })
      .populate('escalatedTo', 'name email role')
      .lean(),
  ]);

  const slaMap = new Map(slaRecords.map((record) => [String(record.complaintId), record]));
  const escalationMap = new Map(escalations.map((record) => [String(record.complaintId), record]));

  return complaints.map((complaint) => ({
    ...complaint,
    sla: slaMap.get(String(complaint._id)) || null,
    escalation: escalationMap.get(String(complaint._id)) || null,
  }));
};

router.get('/', auth, async (req, res, next) => {
  try {
    const filters = buildComplaintQuery(req.user, req.query);

    if (filters === null) {
      return res.json([]);
    }

    const complaints = await Complaint.find(filters)
      .populate('userId', 'name email role')
      .populate('departmentId', 'departmentName')
      .populate('statusHistory.changedBy', 'name role')
      .sort({ createdAt: -1 })
      .lean();

    res.json(await enrichComplaints(complaints));
  } catch (error) {
    next(error);
  }
});

router.post('/', auth, requireRole('citizen'), upload.single('image'), async (req, res, next) => {
  try {
    const { title, description, issueType, location } = req.body;

    if (!title || !description || !issueType || !location) {
      return res
        .status(400)
        .json({ message: 'Title, description, issue type, and location are required.' });
    }

    const department = await resolveDepartmentForIssue(issueType);
    const complaint = await Complaint.create({
      userId: req.user._id,
      title: title.trim(),
      description: description.trim(),
      issueType,
      imageUrl: req.file ? `/uploads/${req.file.filename}` : '',
      location: location.trim(),
      departmentId: department ? department._id : null,
      statusHistory: [
        {
          status: 'Registered',
          note: 'Complaint submitted by citizen.',
          changedBy: req.user._id,
          changedAt: new Date(),
        },
      ],
    });

    const populatedDepartment = department
      ? await Department.findById(department._id).populate('assignedOfficers', '_id')
      : null;
    const admins = await getAdminUsers();
    const officerIds = (populatedDepartment?.assignedOfficers || []).map((officer) => officer._id);

    await Promise.all([
      createSlaRecord(complaint),
      notifyUsers(
        admins.map((admin) => admin._id),
        `New complaint "${complaint.title}" has been registered.`,
        'system'
      ),
      notifyUsers(
        officerIds,
        `New complaint "${complaint.title}" has been assigned to your department.`,
        'system'
      ),
    ]);

    const createdComplaint = await Complaint.findById(complaint._id)
      .populate('userId', 'name email role')
      .populate('departmentId', 'departmentName')
      .populate('statusHistory.changedBy', 'name role')
      .lean();

    const [enrichedComplaint] = await enrichComplaints([createdComplaint]);
    res.status(201).json(enrichedComplaint);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', auth, async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('userId', 'name email role')
      .populate('departmentId', 'departmentName')
      .populate('statusHistory.changedBy', 'name role')
      .lean();

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found.' });
    }

    if (!canAccessComplaint(req.user, complaint)) {
      return res.status(403).json({ message: 'You do not have access to this complaint.' });
    }

    const [enrichedComplaint] = await enrichComplaints([complaint]);
    res.json(enrichedComplaint);
  } catch (error) {
    next(error);
  }
});

router.patch('/:id/status', auth, requireRole('officer', 'admin'), async (req, res, next) => {
  try {
    const { status, note } = req.body;
    const allowedStatuses = ['Registered', 'In Progress', 'Resolved', 'Escalated'];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid complaint status.' });
    }

    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found.' });
    }

    if (!canAccessComplaint(req.user, complaint)) {
      return res.status(403).json({ message: 'You do not have access to update this complaint.' });
    }

    if (status === 'Escalated') {
      await escalateComplaint(complaint, {
        reason: note?.trim() || 'Complaint was manually escalated by staff.',
        changedBy: req.user._id,
      });
    } else {
      complaint.status = status;
      complaint.resolvedAt = status === 'Resolved' ? new Date() : null;
      complaint.statusHistory.push({
        status,
        note: note?.trim() || `Status updated to ${status}.`,
        changedBy: req.user._id,
        changedAt: new Date(),
      });
      await complaint.save();
      await updateSlaStatus(complaint._id, complaint.resolvedAt);
      await notifyUsers(
        [complaint.userId],
        `Your complaint "${complaint.title}" status changed to ${status}.`,
        'system'
      );
    }

    const updatedComplaint = await Complaint.findById(req.params.id)
      .populate('userId', 'name email role')
      .populate('departmentId', 'departmentName')
      .populate('statusHistory.changedBy', 'name role')
      .lean();

    const [enrichedComplaint] = await enrichComplaints([updatedComplaint]);
    res.json(enrichedComplaint);
  } catch (error) {
    next(error);
  }
});

module.exports = router;

