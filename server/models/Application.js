const mongoose = require('mongoose');
const { STATUSES, JOB_TYPES } = require('../utils/constants');

// Interview rounds are embedded because they only exist inside one application.
const interviewSchema = new mongoose.Schema({
  round: { type: String, required: true, trim: true, maxlength: 80 },
  date: { type: Date },
  notes: { type: String, trim: true, maxlength: 2000 },
});

const applicationSchema = new mongoose.Schema(
  {
    // Relationship: every application belongs to one user
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    companyName: { type: String, required: [true, 'Company name is required'], trim: true, maxlength: 100 },
    jobRole: { type: String, required: [true, 'Job role is required'], trim: true, maxlength: 100 },
    jobDescription: { type: String, trim: true, maxlength: 5000 },
    jobType: { type: String, enum: JOB_TYPES, default: 'Full-time' },
    location: { type: String, trim: true, maxlength: 100 },
    salary: { type: String, trim: true, maxlength: 50 },
    applicationDate: { type: Date, default: Date.now },
    status: { type: String, enum: STATUSES, default: 'Applied' },
    jobUrl: { type: String, trim: true, maxlength: 500 },
    notes: { type: String, trim: true, maxlength: 5000 },
    interviews: [interviewSchema],
  },
  { timestamps: true }
);

// Indexes for the queries we actually run: list by user sorted by date, and filter by status.
applicationSchema.index({ userId: 1, applicationDate: -1 });
applicationSchema.index({ userId: 1, status: 1 });

module.exports = mongoose.model('Application', applicationSchema);
