const { Router } = require('express');
const Task = require('../models/Task');

const router = Router();

// GET /api/tasks – Fetch all tasks (optional ?completed=true/false filter)
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.completed !== undefined) {
      filter.completed = req.query.completed === 'true';
    }
    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    console.error(`[Tasks] GET all error: ${err.message}`);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

// GET /api/tasks/:id – Fetch a single task by ID
router.get('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }
    res.json(task);
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid task ID format' });
    }
    console.error(`[Tasks] GET by ID error: ${err.message}`);
    res.status(500).json({ error: 'Failed to fetch task' });
  }
});

// POST /api/tasks – Create a new task
router.post('/', async (req, res) => {
  try {
    const { title, description } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ error: 'Title is required' });
    }
    const task = await Task.create({ title: title.trim(), description });
    res.status(201).json(task);
  } catch (err) {
    console.error(`[Tasks] POST error: ${err.message}`);
    res.status(500).json({ error: 'Failed to create task' });
  }
});

// PUT /api/tasks/:id – Update an existing task
router.put('/:id', async (req, res) => {
  try {
    const updates = {};
    if (req.body.title !== undefined) {
      if (!req.body.title.trim()) {
        return res.status(400).json({ error: 'Title cannot be empty' });
      }
      updates.title = req.body.title.trim();
    }
    if (req.body.description !== undefined) {
      updates.description = req.body.description;
    }
    if (req.body.completed !== undefined) {
      updates.completed = req.body.completed;
    }

    const task = await Task.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }
    res.json(task);
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid task ID format' });
    }
    console.error(`[Tasks] PUT error: ${err.message}`);
    res.status(500).json({ error: 'Failed to update task' });
  }
});

// DELETE /api/tasks/:id – Delete a task
router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }
    res.json({ message: 'Task deleted' });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid task ID format' });
    }
    console.error(`[Tasks] DELETE error: ${err.message}`);
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

module.exports = router;
