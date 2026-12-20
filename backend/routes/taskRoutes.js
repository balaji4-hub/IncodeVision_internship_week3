const express = require('express');
const Task = require('../models/Task');

const router = express.Router();

// Maps Mongoose errors to sensible HTTP status codes
const handleError = (res, err) => {
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ error: err.message });
  }
  res.status(500).json({ error: 'Server error' });
};

// GET /api/tasks?filter=all|active|completed
router.get('/', async (req, res) => {
  try {
    const { filter = 'all' } = req.query;
    const query = {};
    if (filter === 'active') query.completed = false;
    else if (filter === 'completed') query.completed = true;

    const tasks = await Task.find(query).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    handleError(res, err);
  }
});

// POST /api/tasks
router.post('/', async (req, res) => {
  try {
    const { title, description, priority } = req.body;
    const task = await Task.create({ title, description, priority });
    res.status(201).json(task);
  } catch (err) {
    handleError(res, err);
  }
});

// PUT /api/tasks/:id  (edit title/description/priority or toggle completed)
router.put('/:id', async (req, res) => {
  try {
    const { title, description, priority, completed } = req.body;
    const updates = Object.fromEntries(
      Object.entries({ title, description, priority, completed }).filter(
        ([, v]) => v !== undefined
      )
    );

    const task = await Task.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json(task);
  } catch (err) {
    handleError(res, err);
  }
});

// DELETE /api/tasks/:id
router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json({ message: 'Task deleted' });
  } catch (err) {
    handleError(res, err);
  }
});

module.exports = router;
