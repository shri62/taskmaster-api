const router = require('express').Router();
const mongoose = require('mongoose');
const Task = require('../../models/Task');
const authMiddleware = require('../../middleware/auth');
const { getOwnedProject } = require('../../utils/auth');

// This router is mounted at /api, so the full paths are written out here.
// Auth is added per route so unknown URLs still return 404.

// POST /api/projects/:projectId/tasks
router.post('/projects/:projectId/tasks', authMiddleware, async (req, res) => {
  try {
    // Check the user owns the parent project first
    const project = await getOwnedProject(req.params.projectId, req.user._id, res);
    if (!project) return;

    const { title, description, status } = req.body;
    const task = await Task.create({ title, description, status, project: project._id });
    res.status(201).json(task);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/projects/:projectId/tasks
router.get('/projects/:projectId/tasks', authMiddleware, async (req, res) => {
  try {
    const project = await getOwnedProject(req.params.projectId, req.user._id, res);
    if (!project) return;

    const tasks = await Task.find({ project: project._id });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Find a task, then check the user owns the task's parent project.
// Returns the task, or sends an error response and returns null.
const getAuthorizedTask = async (taskId, userId, res) => {
  if (!mongoose.isValidObjectId(taskId)) {
    res.status(400).json({ message: 'Invalid task id' });
    return null;
  }

  const task = await Task.findById(taskId);
  if (!task) {
    res.status(404).json({ message: 'Task not found' });
    return null;
  }

  // Task -> parent project -> owner check
  const project = await getOwnedProject(task.project, userId, res);
  if (!project) return null;

  return task;
};

// PUT /api/tasks/:taskId
router.put('/tasks/:taskId', authMiddleware, async (req, res) => {
  try {
    const task = await getAuthorizedTask(req.params.taskId, req.user._id, res);
    if (!task) return;

    // The parent project can't be changed
    const { title, description, status } = req.body;
    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (status !== undefined) task.status = status;

    await task.save();
    res.json(task);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/tasks/:taskId
router.delete('/tasks/:taskId', authMiddleware, async (req, res) => {
  try {
    const task = await getAuthorizedTask(req.params.taskId, req.user._id, res);
    if (!task) return;

    await task.deleteOne();
    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
