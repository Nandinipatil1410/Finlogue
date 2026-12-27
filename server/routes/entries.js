import express from 'express';
import Entry from '../models/Entry.js';
import authenticate from '../middleware/authMiddleware.js';

const router = express.Router();

// GET all entries for user
router.get('/', authenticate, async (req, res) => {
  const entries = await Entry.find({ userId: req.user.id });
  res.json(entries);
});

const pickEntryFields = (body = {}) => {
  const allowed = {};
  if (body.category !== undefined) allowed.category = body.category;
  if (body.name !== undefined) allowed.name = body.name;
  if (body.amount !== undefined) allowed.amount = body.amount;
  if (body.profit !== undefined) allowed.profit = body.profit;
  if (body.date !== undefined) allowed.date = body.date;
  return allowed;
};

// POST create entry
router.post('/', authenticate, async (req, res) => {
  const entry = new Entry({ ...pickEntryFields(req.body), userId: req.user.id });
  await entry.save();
  res.status(201).json(entry);
});

// PUT update entry
router.put('/:id', authenticate, async (req, res) => {
  const updated = await Entry.findOneAndUpdate(
    { _id: req.params.id, userId: req.user.id },
    { $set: pickEntryFields(req.body) },
    { new: true, runValidators: true }
  );
  if (!updated) return res.status(404).json({ message: 'Entry not found' });
  res.json(updated);
});

// DELETE entry
router.delete('/:id', authenticate, async (req, res) => {
  await Entry.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
  res.json({ message: 'Deleted' });
});

export default router;
