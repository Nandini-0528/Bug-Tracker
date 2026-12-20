const mongoose = require('mongoose');
const { Bug, PRIORITIES, STATUSES, MODULES } = require('../models/Bug');

/**
 * Helper to find a bug by MongoDB ObjectId or readable key (e.g. BUG-1001).
 */
async function findBugByIdentifier(id) {
  if (/^BUG-\d+$/i.test(id)) {
    return Bug.findOne({ bugKey: id.toUpperCase() });
  }
  if (mongoose.Types.ObjectId.isValid(id)) {
    return Bug.findById(id);
  }
  return null;
}

/**
 * Escapes special regex characters so user search queries never throw regex errors.
 */
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Maps frontend sort keys to MongoDB sort objects.
 */
function getSortObject(sortKey) {
  const sortMap = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    updated: { updatedAt: -1 },
    title_asc: { title: 1 },
    title_desc: { title: -1 },
  };
  return sortMap[sortKey] || { createdAt: -1 };
}

/**
 * GET /api/bugs
 * Lists bugs with optional search, status, priority, module filtering, and sorting.
 */
async function getBugs(req, res, next) {
  try {
    const { search, status, priority, module: bugModule, sort = 'newest', limit } = req.query;
    const filter = {};

    if (status && status !== 'All' && STATUSES.includes(status)) {
      filter.status = status;
    }

    if (priority && priority !== 'All' && PRIORITIES.includes(priority)) {
      filter.priority = priority;
    }

    if (bugModule && bugModule !== 'All' && MODULES.includes(bugModule)) {
      filter.module = bugModule;
    }

    if (search && typeof search === 'string' && search.trim().length > 0) {
      const safePattern = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [
        { bugKey: safePattern },
        { title: safePattern },
        { description: safePattern },
        { module: safePattern },
        { reporter: safePattern },
      ];
    }

    let query = Bug.find(filter).sort(getSortObject(sort));

    // Optional priority ranking sort handled after query when requested
    const parsedLimit = Number.parseInt(limit, 10);
    if (!Number.isNaN(parsedLimit) && parsedLimit > 0 && parsedLimit <= 500) {
      if (sort !== 'priority_desc' && sort !== 'priority_asc') {
        query = query.limit(parsedLimit);
      }
    }

    let bugs = await query.lean();

    if (sort === 'priority_desc' || sort === 'priority_asc') {
      const weights = { Critical: 4, High: 3, Medium: 2, Low: 1 };
      bugs.sort((a, b) => {
        const diff = (weights[b.priority] || 0) - (weights[a.priority] || 0);
        if (diff !== 0) {
          return sort === 'priority_desc' ? diff : -diff;
        }
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
      if (!Number.isNaN(parsedLimit) && parsedLimit > 0 && parsedLimit <= 500) {
        bugs = bugs.slice(0, parsedLimit);
      }
    }

    res.json({
      success: true,
      count: bugs.length,
      data: bugs,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/bugs/stats
 * Aggregates real-time metrics for dashboard KPI cards and analytics charts.
 */
async function getBugStats(req, res, next) {
  try {
    const [statusAgg, priorityAgg, moduleAgg, recentBugs] = await Promise.all([
      Bug.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Bug.aggregate([{ $group: { _id: '$priority', count: { $sum: 1 } } }]),
      Bug.aggregate([
        { $group: { _id: '$module', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Bug.find()
        .sort({ updatedAt: -1 })
        .limit(6)
        .select('bugKey title status priority module reporter updatedAt createdAt')
        .lean(),
    ]);

    const statusCounts = {
      Open: 0,
      'In Progress': 0,
      Resolved: 0,
    };
    statusAgg.forEach((item) => {
      if (Object.prototype.hasOwnProperty.call(statusCounts, item._id)) {
        statusCounts[item._id] = item.count;
      }
    });

    const priorityCounts = {
      Critical: 0,
      High: 0,
      Medium: 0,
      Low: 0,
    };
    priorityAgg.forEach((item) => {
      if (Object.prototype.hasOwnProperty.call(priorityCounts, item._id)) {
        priorityCounts[item._id] = item.count;
      }
    });

    const total = statusCounts.Open + statusCounts['In Progress'] + statusCounts.Resolved;
    const resolutionRate = total > 0 ? Math.round((statusCounts.Resolved / total) * 100) : 0;

    res.json({
      success: true,
      data: {
        total,
        open: statusCounts.Open,
        inProgress: statusCounts['In Progress'],
        resolved: statusCounts.Resolved,
        resolutionRate,
        criticalOpen: await Bug.countDocuments({ priority: 'Critical', status: { $ne: 'Resolved' } }),
        byStatus: statusCounts,
        byPriority: priorityCounts,
        byModule: moduleAgg.map((m) => ({ name: m._id || 'Other', count: m.count })),
        recentActivity: recentBugs,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/bugs/:id
 * Returns a single bug document by ObjectId or BUG-XXXX key.
 */
async function getBugById(req, res, next) {
  try {
    const bug = await findBugByIdentifier(req.params.id);
    if (!bug) {
      return res.status(404).json({
        success: false,
        message: 'Bug not found.',
      });
    }
    return res.json({
      success: true,
      data: bug,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/bugs
 * Creates a new bug report in MongoDB.
 */
async function createBug(req, res, next) {
  try {
    const { title, description, priority, status, module: bugModule, reporter } = req.body;

    const bug = new Bug({
      title: title.trim(),
      description: description.trim(),
      priority: priority || 'Medium',
      status: status || 'Open',
      module: bugModule || 'Frontend',
      reporter: reporter && reporter.trim() ? reporter.trim() : 'Anonymous',
    });

    const savedBug = await bug.save();

    res.status(201).json({
      success: true,
      message: `Bug ${savedBug.bugKey} reported successfully.`,
      data: savedBug,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/bugs/:id
 * Updates an existing bug report.
 */
async function updateBug(req, res, next) {
  try {
    const bug = await findBugByIdentifier(req.params.id);
    if (!bug) {
      return res.status(404).json({
        success: false,
        message: 'Bug not found.',
      });
    }

    const { title, description, priority, status, module: bugModule, reporter } = req.body;

    if (title !== undefined) bug.title = title.trim();
    if (description !== undefined) bug.description = description.trim();
    if (priority !== undefined) bug.priority = priority;
    if (status !== undefined) bug.status = status;
    if (bugModule !== undefined && bugModule !== '') bug.module = bugModule;
    if (reporter !== undefined) {
      bug.reporter = reporter.trim() || 'Anonymous';
    }

    const updatedBug = await bug.save();

    return res.json({
      success: true,
      message: `Bug ${updatedBug.bugKey} updated successfully.`,
      data: updatedBug,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/bugs/:id/status
 * Fast endpoint for inline status updates from the table, board, or detail drawer.
 */
async function updateBugStatus(req, res, next) {
  try {
    const bug = await findBugByIdentifier(req.params.id);
    if (!bug) {
      return res.status(404).json({
        success: false,
        message: 'Bug not found.',
      });
    }

    bug.status = req.body.status;
    const updatedBug = await bug.save();

    return res.json({
      success: true,
      message: `${updatedBug.bugKey} marked as ${updatedBug.status}.`,
      data: updatedBug,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * DELETE /api/bugs/:id
 * Permanently removes a bug report from MongoDB.
 */
async function deleteBug(req, res, next) {
  try {
    const bug = await findBugByIdentifier(req.params.id);
    if (!bug) {
      return res.status(404).json({
        success: false,
        message: 'Bug not found.',
      });
    }

    await bug.deleteOne();

    return res.json({
      success: true,
      message: `Bug ${bug.bugKey} deleted successfully.`,
      data: { _id: bug._id, bugKey: bug.bugKey },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getBugs,
  getBugStats,
  getBugById,
  createBug,
  updateBug,
  updateBugStatus,
  deleteBug,
};
