const express = require('express');
const {
  getBugs,
  getBugStats,
  getBugById,
  createBug,
  updateBug,
  updateBugStatus,
  deleteBug,
} = require('../controllers/bugController');
const {
  requireDatabase,
  validateBugId,
  validateBugPayload,
  validateStatusUpdate,
} = require('../middleware/validateBug');

const router = express.Router();

// Ensure MongoDB is connected before executing bug operations
router.use(requireDatabase);

// Stats route must come BEFORE /:id so "stats" is not treated as a bug ID
router.get('/stats', getBugStats);

router.route('/')
  .get(getBugs)
  .post(validateBugPayload(true), createBug);

router.route('/:id')
  .get(validateBugId, getBugById)
  .put(validateBugId, validateBugPayload(false), updateBug)
  .delete(validateBugId, deleteBug);

router.patch('/:id/status', validateBugId, validateStatusUpdate, updateBugStatus);

module.exports = router;
