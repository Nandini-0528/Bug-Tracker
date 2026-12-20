const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config({ path: path.resolve(__dirname, '..', '..', '.env') });

const { connectDB } = require('../config/db');
const { Bug } = require('../models/Bug');
const { Counter } = require('../models/Counter');

const sampleBugs = [
  {
    title: 'Login button stays disabled after correcting invalid password',
    description:
      'When a user enters a wrong password once and then corrects it, the Sign In button remains stuck in a disabled state until the page is refreshed. Reproducible on Chrome and Edge.',
    priority: 'Critical',
    status: 'Open',
    module: 'Auth',
    reporter: 'Ananya Sharma',
  },
  {
    title: 'Dashboard charts overflow horizontally on 375px mobile screens',
    description:
      'On smaller smartphone viewports (iPhone SE / 375px width), the summary analytics panel triggers a horizontal scrollbar and clips the right-side legend labels.',
    priority: 'High',
    status: 'In Progress',
    module: 'UI/UX',
    reporter: 'Rohan Verma',
  },
  {
    title: 'MongoDB query timeout when filtering by long search keywords',
    description:
      'Entering unescaped regex characters or long strings inside the search input causes slow queries and intermittent 500 responses on the /api/bugs endpoint.',
    priority: 'High',
    status: 'Resolved',
    module: 'Database',
    reporter: 'Priya Nair',
  },
  {
    title: 'CSV export drops commas inside bug descriptions',
    description:
      'Exported CSV rows shift columns to the right whenever a bug description contains a comma or newline character. Values need proper RFC 4180 double-quote escaping.',
    priority: 'Medium',
    status: 'Open',
    module: 'Frontend',
    reporter: 'Karthik Reddy',
  },
  {
    title: 'Edit modal retains previous bug title when switched rapidly',
    description:
      'If a user opens the edit dialog for BUG-1001, closes it quickly, and clicks edit on BUG-1002, the form briefly displays stale state from the first ticket.',
    priority: 'Medium',
    status: 'In Progress',
    module: 'Frontend',
    reporter: 'Sneha Patel',
  },
  {
    title: 'API returns 500 instead of 400 for malformed ObjectId parameters',
    description:
      'Sending GET /api/bugs/invalid-id currently bubbles up a Mongoose CastError instead of returning a clean 400 Bad Request JSON payload with guidance.',
    priority: 'Medium',
    status: 'Resolved',
    module: 'API',
    reporter: 'Vikram Singh',
  },
  {
    title: 'Tooltip on resolved badge clips behind sticky table header',
    description:
      'Hovering over status badges in the first row renders the tooltip beneath the sticky header due to mismatched z-index stacking context.',
    priority: 'Low',
    status: 'Open',
    module: 'UI/UX',
    reporter: 'Meera Joshi',
  },
  {
    title: 'Duplicate network requests fired while typing in search bar',
    description:
      'Each keystroke triggers an immediate GET /api/bugs request without debouncing, causing redundant load and occasional out-of-order UI updates.',
    priority: 'High',
    status: 'Resolved',
    module: 'Performance',
    reporter: 'Arjun Mehta',
  },
  {
    title: 'Dark sidebar scrollbar appears bright white on Windows Chrome',
    description:
      'The default OS scrollbar clashes with the dark navigation rail when the viewport height is short. Add subtle custom scrollbar styling.',
    priority: 'Low',
    status: 'In Progress',
    module: 'UI/UX',
    reporter: 'Divya Kapoor',
  },
  {
    title: 'Health check endpoint does not report database connection loss',
    description:
      'GET /api/health returns HTTP 200 even after MongoDB disconnects unexpectedly. It should expose mongoose readyState and return HTTP 503 when degraded.',
    priority: 'Critical',
    status: 'Resolved',
    module: 'Backend',
    reporter: 'Siddharth Rao',
  },
];

async function seedDatabase() {
  const shouldReset = process.argv.includes('--reset');

  try {
    await connectDB(process.env.MONGO_URI);

    const existingCount = await Bug.countDocuments();
    if (existingCount > 0 && !shouldReset) {
      console.log(
        `[SEED] Database already contains ${existingCount} bug(s). Run "npm run seed -- --reset" to replace with sample data.`
      );
      return;
    }

    if (shouldReset) {
      await Bug.deleteMany({});
      await Counter.deleteMany({ _id: 'bugKey' });
      console.log('[SEED] Cleared existing bugs and reset bugKey sequence.');
    }

    for (const bugData of sampleBugs) {
      const bug = new Bug(bugData);
      await bug.save();
    }

    console.log(`[SEED] Successfully seeded ${sampleBugs.length} sample bugs into MongoDB.`);
  } catch (err) {
    console.error(`[SEED] Failed to seed database: ${err.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close().catch(() => {});
  }
}

seedDatabase();
