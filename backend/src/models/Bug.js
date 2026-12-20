const mongoose = require('mongoose');
const { getNextSequence } = require('./Counter');

const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
const STATUSES = ['Open', 'In Progress', 'Resolved'];
const MODULES = ['Frontend', 'Backend', 'Database', 'API', 'Auth', 'UI/UX', 'Performance', 'Other'];

const bugSchema = new mongoose.Schema(
  {
    bugKey: {
      type: String,
      unique: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Bug title is required.'],
      trim: true,
      minlength: [3, 'Bug title must be at least 3 characters long.'],
      maxlength: [120, 'Bug title cannot exceed 120 characters.'],
    },
    description: {
      type: String,
      required: [true, 'Bug description is required.'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters long.'],
      maxlength: [2000, 'Description cannot exceed 2000 characters.'],
    },
    priority: {
      type: String,
      enum: {
        values: PRIORITIES,
        message: 'Priority must be one of: Low, Medium, High, Critical.',
      },
      default: 'Medium',
      index: true,
    },
    status: {
      type: String,
      enum: {
        values: STATUSES,
        message: 'Status must be one of: Open, In Progress, Resolved.',
      },
      default: 'Open',
      index: true,
    },
    module: {
      type: String,
      enum: {
        values: MODULES,
        message: `Module must be one of: ${MODULES.join(', ')}.`,
      },
      default: 'Frontend',
    },
    reporter: {
      type: String,
      trim: true,
      maxlength: [60, 'Reporter name cannot exceed 60 characters.'],
      default: 'Anonymous',
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Text index to support fast keyword search across bug documents
bugSchema.index({
  bugKey: 'text',
  title: 'text',
  description: 'text',
  module: 'text',
  reporter: 'text',
});

// Generate a human-readable key (BUG-1001, BUG-1002...) before saving new bugs
bugSchema.pre('save', async function generateBugKey(next) {
  if (this.isNew && !this.bugKey) {
    try {
      const seq = await getNextSequence('bugKey');
      this.bugKey = `BUG-${seq}`;
    } catch (err) {
      return next(err);
    }
  }

  // Track resolution timestamp automatically when status transitions
  if (this.isModified('status')) {
    if (this.status === 'Resolved' && !this.resolvedAt) {
      this.resolvedAt = new Date();
    } else if (this.status !== 'Resolved') {
      this.resolvedAt = null;
    }
  }

  next();
});

const Bug = mongoose.model('Bug', bugSchema);

module.exports = {
  Bug,
  PRIORITIES,
  STATUSES,
  MODULES,
};
