require('dotenv').config();

const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

const Complaint = require('./models/Complaint');
const Department = require('./models/Department');
const Escalation = require('./models/Escalation');
const Notification = require('./models/Notification');
const SLATracking = require('./models/SLATracking');
const User = require('./models/User');
const { createSlaRecord } = require('./utils/slaChecker');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  await Promise.all([
    Notification.deleteMany({}),
    Escalation.deleteMany({}),
    SLATracking.deleteMany({}),
    Complaint.deleteMany({}),
    Department.deleteMany({}),
    User.deleteMany({}),
  ]);

  const passwordMap = {
    admin: await bcrypt.hash('Admin@123', 12),
    officer: await bcrypt.hash('Officer@123', 12),
    citizen: await bcrypt.hash('Citizen@123', 12),
  };

  const [roadDepartment, waterDepartment, sanitationDepartment] = await Department.create([
    { departmentName: 'Road Maintenance' },
    { departmentName: 'Water Supply' },
    { departmentName: 'Sanitation' },
  ]);

  const [admin, officer, citizenOne, citizenTwo] = await User.create([
    {
      name: 'Municipal Admin',
      email: 'admin@municipality.gov',
      password: passwordMap.admin,
      role: 'admin',
    },
    {
      name: 'Amit Road Officer',
      email: 'road.officer@municipality.gov',
      password: passwordMap.officer,
      role: 'officer',
      department: roadDepartment._id,
    },
    {
      name: 'Citizen One',
      email: 'citizen.one@example.com',
      password: passwordMap.citizen,
      role: 'citizen',
    },
    {
      name: 'Citizen Two',
      email: 'citizen.two@example.com',
      password: passwordMap.citizen,
      role: 'citizen',
    },
  ]);

  roadDepartment.assignedOfficers = [officer._id];
  await roadDepartment.save();

  const now = new Date();
  const daysAgo = (days) => {
    const date = new Date(now);
    date.setDate(date.getDate() - days);
    return date;
  };

  const complaints = await Complaint.insertMany([
    {
      userId: citizenOne._id,
      title: 'Potholes near Central Avenue',
      description: 'Multiple deep potholes are causing traffic and safety issues.',
      issueType: 'road',
      location: 'Central Avenue, Ward 12',
      status: 'Registered',
      departmentId: roadDepartment._id,
      createdAt: daysAgo(1),
      updatedAt: daysAgo(1),
      statusHistory: [
        {
          status: 'Registered',
          note: 'Complaint submitted by citizen.',
          changedBy: citizenOne._id,
          changedAt: daysAgo(1),
        },
      ],
    },
    {
      userId: citizenOne._id,
      title: 'Streetlight outage on Ring Road',
      description: 'The entire stretch has been dark for two nights.',
      issueType: 'electricity',
      location: 'Ring Road Junction',
      status: 'In Progress',
      departmentId: roadDepartment._id,
      createdAt: daysAgo(2),
      updatedAt: daysAgo(1),
      statusHistory: [
        {
          status: 'Registered',
          note: 'Complaint submitted by citizen.',
          changedBy: citizenOne._id,
          changedAt: daysAgo(2),
        },
        {
          status: 'In Progress',
          note: 'Maintenance team assigned.',
          changedBy: officer._id,
          changedAt: daysAgo(1),
        },
      ],
    },
    {
      userId: citizenTwo._id,
      title: 'Water leakage near school gate',
      description: 'Water is flowing continuously and flooding the sidewalk.',
      issueType: 'water',
      location: 'North School Gate',
      status: 'Resolved',
      departmentId: waterDepartment._id,
      createdAt: daysAgo(3),
      updatedAt: daysAgo(1),
      resolvedAt: daysAgo(1),
      statusHistory: [
        {
          status: 'Registered',
          note: 'Complaint submitted by citizen.',
          changedBy: citizenTwo._id,
          changedAt: daysAgo(3),
        },
        {
          status: 'Resolved',
          note: 'Leak repaired and flow restored.',
          changedBy: admin._id,
          changedAt: daysAgo(1),
        },
      ],
    },
    {
      userId: citizenTwo._id,
      title: 'Uncollected garbage near market',
      description: 'Garbage has not been collected for three days.',
      issueType: 'garbage',
      location: 'Old Market Square',
      status: 'Escalated',
      departmentId: sanitationDepartment._id,
      createdAt: daysAgo(4),
      updatedAt: daysAgo(1),
      statusHistory: [
        {
          status: 'Registered',
          note: 'Complaint submitted by citizen.',
          changedBy: citizenTwo._id,
          changedAt: daysAgo(4),
        },
        {
          status: 'Escalated',
          note: 'Garbage complaint exceeded SLA.',
          changedBy: admin._id,
          changedAt: daysAgo(1),
        },
      ],
    },
    {
      userId: citizenOne._id,
      title: 'Drainage blockage after rain',
      description: 'Blocked drain causing dirty water to accumulate on the road.',
      issueType: 'sanitation',
      location: 'Lake View Colony',
      status: 'Registered',
      departmentId: sanitationDepartment._id,
      createdAt: daysAgo(1),
      updatedAt: daysAgo(1),
      statusHistory: [
        {
          status: 'Registered',
          note: 'Complaint submitted by citizen.',
          changedBy: citizenOne._id,
          changedAt: daysAgo(1),
        },
      ],
    },
  ]);

  for (const complaint of complaints) {
    await createSlaRecord(complaint);
  }

  const escalatedComplaint = complaints.find((complaint) => complaint.status === 'Escalated');
  const escalatedSla = await SLATracking.findOne({ complaintId: escalatedComplaint._id });

  if (escalatedSla) {
    escalatedSla.deadline = daysAgo(2);
    escalatedSla.status = 'delayed';
    await escalatedSla.save();
  }

  await Escalation.create({
    complaintId: escalatedComplaint._id,
    escalatedTo: admin._id,
    reason: 'Garbage complaint exceeded the 1-day SLA window.',
    escalatedAt: daysAgo(1),
  });

  await Notification.insertMany([
    {
      userId: admin._id,
      message: 'Complaint "Uncollected garbage near market" was escalated for administrative attention.',
      type: 'system',
      isRead: false,
      createdAt: daysAgo(1),
      updatedAt: daysAgo(1),
    },
    {
      userId: citizenTwo._id,
      message: 'Your complaint "Uncollected garbage near market" has been escalated for urgent handling.',
      type: 'system',
      isRead: false,
      createdAt: daysAgo(1),
      updatedAt: daysAgo(1),
    },
  ]);

  console.log('Seed data created successfully.');
  await mongoose.disconnect();
};

seed().catch(async (error) => {
  console.error('Seed failed:', error.message);
  await mongoose.disconnect();
  process.exit(1);
});

