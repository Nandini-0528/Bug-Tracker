const mongoose = require('mongoose');

/**
 * Simple atomic counter collection used to generate readable bug keys
 * like BUG-1001, BUG-1002, etc.
 */
const counterSchema = new mongoose.Schema({
  _id: {
    type: String,
    required: true,
  },
  seq: {
    type: Number,
    default: 1000,
  },
});

const Counter = mongoose.model('Counter', counterSchema);

async function getNextSequence(name) {
  const counter = await Counter.findByIdAndUpdate(
    name,
    { $inc: { seq: 1 } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );

  // Ensure numbering starts cleanly at 1001 even on first upsert
  if (counter.seq < 1001) {
    counter.seq = 1001;
    await counter.save();
  }

  return counter.seq;
}

module.exports = { Counter, getNextSequence };
