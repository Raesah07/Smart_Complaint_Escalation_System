const express = require('express');
const Department = require('../models/Department');
const User = require('../models/User');
const auth = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');

const router = express.Router();

router.get('/', auth, async (_req, res, next) => {
  try {
    const departments = await Department.find()
      .populate('assignedOfficers', 'name email role department')
      .sort({ departmentName: 1 });

    res.json(departments);
  } catch (error) {
    next(error);
  }
});

router.get('/officers', auth, requireRole('admin'), async (_req, res, next) => {
  try {
    const officers = await User.find({ role: 'officer' })
      .select('name email role department')
      .populate('department', 'departmentName')
      .sort({ name: 1 });

    res.json(officers);
  } catch (error) {
    next(error);
  }
});

router.post('/', auth, requireRole('admin'), async (req, res, next) => {
  try {
    const { departmentName } = req.body;

    if (!departmentName?.trim()) {
      return res.status(400).json({ message: 'Department name is required.' });
    }

    const existingDepartment = await Department.findOne({
      departmentName: departmentName.trim(),
    });

    if (existingDepartment) {
      return res.status(409).json({ message: 'Department already exists.' });
    }

    const department = await Department.create({
      departmentName: departmentName.trim(),
    });

    res.status(201).json(department);
  } catch (error) {
    next(error);
  }
});

router.patch('/:id/assign-officers', auth, requireRole('admin'), async (req, res, next) => {
  try {
    const officerIds = [...new Set((req.body.officerIds || []).filter(Boolean))];
    const department = await Department.findById(req.params.id);

    if (!department) {
      return res.status(404).json({ message: 'Department not found.' });
    }

    const officers = await User.find({
      _id: { $in: officerIds },
      role: 'officer',
    });

    if (officers.length !== officerIds.length) {
      return res.status(400).json({ message: 'One or more selected officers are invalid.' });
    }

    const previousOfficerIds = department.assignedOfficers.map((officerId) => String(officerId));
    const removedOfficerIds = previousOfficerIds.filter((officerId) => !officerIds.includes(officerId));

    await Department.updateMany(
      { _id: { $ne: department._id } },
      { $pull: { assignedOfficers: { $in: officerIds } } }
    );

    if (removedOfficerIds.length) {
      await User.updateMany({ _id: { $in: removedOfficerIds } }, { $set: { department: null } });
    }

    if (officerIds.length) {
      await User.updateMany({ _id: { $in: officerIds } }, { $set: { department: department._id } });
    }

    department.assignedOfficers = officerIds;
    await department.save();

    const updatedDepartment = await Department.findById(department._id)
      .populate('assignedOfficers', 'name email role department')
      .lean();

    res.json(updatedDepartment);
  } catch (error) {
    next(error);
  }
});

module.exports = router;

