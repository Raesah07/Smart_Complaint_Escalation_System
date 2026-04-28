const mongoose = require('mongoose');

const slaTrackingSchema = new mongoose.Schema(
  {
    complaintId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Complaint',
      required: true,
      unique: true,
    },
    deadline: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ['on-time', 'delayed'],
      default: 'on-time',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('SLATracking', slaTrackingSchema);

