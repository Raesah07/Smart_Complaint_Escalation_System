const Complaint = require('../models/Complaint');
const Department = require('../models/Department');
const Escalation = require('../models/Escalation');
const Notification = require('../models/Notification');
const SLATracking = require('../models/SLATracking');
const User = require('../models/User');

const SLA_DAYS = {
  road: 3,
  water: 2,
  garbage: 1,
  sanitation: 2,
  electricity: 1,
  other: 3,
};

const ISSUE_TO_DEPARTMENT = {
  road: /road/i,
  water: /water/i,
  garbage: /sanitation|waste/i,
  sanitation: /sanitation|waste/i,
  electricity: /electric|power/i,
  other: /.*/i,
};

const addDays = (date, days) => {
  const deadline = new Date(date);
  deadline.setDate(deadline.getDate() + days);
  return deadline;
};

const getAdminUsers = () =>
  User.find({ role: 'admin' })
    .select('_id name email')
    .sort({ createdAt: 1 });

const notifyUsers = async (userIds, message, type = 'system') => {
  const uniqueUserIds = [...new Set(userIds.map((userId) => String(userId)).filter(Boolean))];

  if (!uniqueUserIds.length) {
    return [];
  }

  return Notification.insertMany(
    uniqueUserIds.map((userId) => ({
      userId,
      message,
      type,
    }))
  );
};

const resolveDepartmentForIssue = async (issueType) => {
  const matcher = ISSUE_TO_DEPARTMENT[issueType] || ISSUE_TO_DEPARTMENT.other;
  const department = await Department.findOne({ departmentName: matcher }).sort({ createdAt: 1 });

  if (department) {
    return department;
  }

  return Department.findOne().sort({ createdAt: 1 });
};

const createSlaRecord = async (complaint) => {
  const deadline = addDays(complaint.createdAt || new Date(), SLA_DAYS[complaint.issueType] || 3);

  return SLATracking.findOneAndUpdate(
    { complaintId: complaint._id },
    {
      complaintId: complaint._id,
      deadline,
      status: 'on-time',
    },
    {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
    }
  );
};

const updateSlaStatus = async (complaintId, resolvedAt = null) => {
  const slaRecord = await SLATracking.findOne({ complaintId });

  if (!slaRecord) {
    return null;
  }

  if (resolvedAt) {
    slaRecord.status = resolvedAt <= slaRecord.deadline ? 'on-time' : 'delayed';
  } else if (new Date() > slaRecord.deadline) {
    slaRecord.status = 'delayed';
  }

  await slaRecord.save();
  return slaRecord;
};

const escalateComplaint = async (
  complaintInput,
  { reason = 'Complaint breached its SLA deadline and was auto-escalated.', changedBy = null } = {}
) => {
  const complaint =
    complaintInput instanceof Complaint ? complaintInput : await Complaint.findById(complaintInput);

  if (!complaint) {
    return null;
  }

  const admins = await getAdminUsers();
  const targetAdmin = admins[0] || null;
  const existingEscalation = await Escalation.findOne({ complaintId: complaint._id });
  let escalation = existingEscalation;
  let createdNewEscalation = false;

  if (!existingEscalation) {
    escalation = await Escalation.create({
      complaintId: complaint._id,
      escalatedTo: targetAdmin ? targetAdmin._id : null,
      reason,
      escalatedAt: new Date(),
    });
    createdNewEscalation = true;
  }

  if (complaint.status !== 'Escalated') {
    complaint.status = 'Escalated';
    complaint.statusHistory.push({
      status: 'Escalated',
      note: reason,
      changedBy,
      changedAt: new Date(),
    });
    await complaint.save();
  }

  await updateSlaStatus(complaint._id);

  if (createdNewEscalation) {
    const adminMessage = `Complaint "${complaint.title}" was escalated for administrative attention.`;
    const citizenMessage = `Your complaint "${complaint.title}" has been escalated for urgent handling.`;
    await notifyUsers(admins.map((admin) => admin._id), adminMessage, 'system');
    await notifyUsers([complaint.userId], citizenMessage, 'system');
  }

  return escalation;
};

const evaluateSlaAndEscalate = async () => {
  const overdueRecords = await SLATracking.find({
    deadline: { $lt: new Date() },
  }).populate('complaintId');

  let escalated = 0;

  for (const record of overdueRecords) {
    const complaint = record.complaintId;

    if (!complaint) {
      continue;
    }

    if (complaint.status === 'Resolved') {
      if (complaint.resolvedAt && complaint.resolvedAt > record.deadline && record.status !== 'delayed') {
        record.status = 'delayed';
        await record.save();
      }
      continue;
    }

    if (record.status !== 'delayed') {
      record.status = 'delayed';
      await record.save();
    }

    if (complaint.status !== 'Escalated') {
      escalated += 1;
    }

    await escalateComplaint(complaint, {
      reason: 'Complaint breached its SLA deadline and was auto-escalated.',
    });
  }

  return {
    checked: overdueRecords.length,
    escalated,
  };
};

module.exports = {
  SLA_DAYS,
  createSlaRecord,
  escalateComplaint,
  evaluateSlaAndEscalate,
  getAdminUsers,
  notifyUsers,
  resolveDepartmentForIssue,
  updateSlaStatus,
};

