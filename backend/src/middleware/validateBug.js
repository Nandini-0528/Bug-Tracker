const mongoose = require('mongoose');
const { PRIORITIES, STATUSES, MODULES } = require('../models/Bug');

/**
 * Prevents requests from hanging if MongoDB is disconnected.
 */
function requireDatabase(req, res, next) {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      success: false,
      message:
        'Database is currently disconnected. Start MongoDB or check MONGO_URI in backend/.env and retry.',
      code: 'DB_DISCONNECTED',
    });
  }
  return next();
}

/**
 * Validates either a valid MongoDB ObjectId or a BUG-XXXX readable key.
 */
function validateBugId(req, res, next) {
  const { id } = req.params;
  const isObjectId = mongoose.Types.ObjectId.isValid(id) && String(new mongoose.Types.ObjectId(id)) === id;
  const isBugKey = /^BUG-\d+$/i.test(id);

  if (!isObjectId && !isBugKey) {
    return res.status(400).json({
      success: false,
      message: 'Invalid bug ID format. Expected a valid MongoDB ID or bug key (e.g., BUG-1001).',
    });
  }
  return next();
}

/**
 * Validates payloads for creating (isCreate=true) or updating a bug.
 * Returns structured field-level errors so the UI can highlight inputs precisely.
 */
function validateBugPayload(isCreate = true) {
  return (req, res, next) => {
    const body = req.body || {};
    const errors = {};

    // Title
    if (isCreate || body.title !== undefined) {
      const title = typeof body.title === 'string' ? body.title.trim() : '';
      if (!title) {
        errors.title = 'Bug title is required.';
      } else if (title.length < 3) {
        errors.title = 'Bug title must be at least 3 characters long.';
      } else if (title.length > 120) {
        errors.title = 'Bug title cannot exceed 120 characters.';
      }
    }

    // Description
    if (isCreate || body.description !== undefined) {
      const description = typeof body.description === 'string' ? body.description.trim() : '';
      if (!description) {
        errors.description = 'Bug description is required.';
      } else if (description.length < 10) {
        errors.description = 'Description must be at least 10 characters long.';
      } else if (description.length > 2000) {
        errors.description = 'Description cannot exceed 2000 characters.';
      }
    }

    // Priority
    if (body.priority !== undefined) {
      if (!PRIORITIES.includes(body.priority)) {
        errors.priority = `Priority must be one of: ${PRIORITIES.join(', ')}.`;
      }
    }

    // Status
    if (body.status !== undefined) {
      if (!STATUSES.includes(body.status)) {
        errors.status = `Status must be one of: ${STATUSES.join(', ')}.`;
      }
    }

    // Module (optional)
    if (body.module !== undefined && body.module !== '') {
      if (!MODULES.includes(body.module)) {
        errors.module = `Module must be one of: ${MODULES.join(', ')}.`;
      }
    }

    // Reporter (optional)
    if (body.reporter !== undefined) {
      const reporter = typeof body.reporter === 'string' ? body.reporter.trim() : '';
      if (reporter.length > 60) {
        errors.reporter = 'Reporter name cannot exceed 60 characters.';
      }
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed. Please review the highlighted fields.',
        errors,
      });
    }

    return next();
  };
}

/**
 * Validates payload for quick status-only PATCH endpoint.
 */
function validateStatusUpdate(req, res, next) {
  const status = req.body?.status;
  if (!status || !STATUSES.includes(status)) {
    return res.status(400).json({
      success: false,
      message: `Invalid status. Must be one of: ${STATUSES.join(', ')}.`,
      errors: { status: `Status must be one of: ${STATUSES.join(', ')}.` },
    });
  }
  return next();
}

module.exports = {
  requireDatabase,
  validateBugId,
  validateBugPayload,
  validateStatusUpdate,
};
