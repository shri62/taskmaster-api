const router = require('express').Router();
const Project = require('../../models/Project');
const Task = require('../../models/Task');
const authMiddleware = require('../../middleware/auth');
const { getOwnedProject } = require('../../utils/auth');

// Every project route requires a logged-in user
router.use(authMiddleware);

// POST /api/projects - create a project owned by the current user
router.post('/', async (req, res) => {
  try {
    const { name, description } = req.body;
    const project = await Project.create({ name, description, user: req.user._id });
    res.status(201).json(project);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/projects - only the current user's projects
router.get('/', async (req, res) => {
  try {
    const projects = await Project.find({ user: req.user._id });
    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/projects/:id
router.get('/:id', async (req, res) => {
  try {
    const project = await getOwnedProject(req.params.id, req.user._id, res);
    if (!project) return;
    res.json(project);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /api/projects/:id
router.put('/:id', async (req, res) => {
  try {
    const project = await getOwnedProject(req.params.id, req.user._id, res);
    if (!project) return;

    // Only allow these fields to change (the owner can't be changed)
    const { name, description } = req.body;
    if (name !== undefined) project.name = name;
    if (description !== undefined) project.description = description;

    await project.save();
    res.json(project);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/projects/:id - also removes the project's tasks
router.delete('/:id', async (req, res) => {
  try {
    const project = await getOwnedProject(req.params.id, req.user._id, res);
    if (!project) return;

    await Task.deleteMany({ project: project._id });
    await project.deleteOne();
    res.json({ message: 'Project and its tasks deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
