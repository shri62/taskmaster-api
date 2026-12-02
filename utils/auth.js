const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const Project = require('../models/Project');

// Create a signed token that expires in 2 hours
const signToken = (user) =>
  jwt.sign({ _id: user._id, username: user.username, email: user.email }, process.env.JWT_SECRET, {
    expiresIn: '2h',
  });

// Find a project and make sure the logged-in user owns it.
// Returns the project, or sends an error response and returns null.
const getOwnedProject = async (projectId, userId, res) => {
  if (!mongoose.isValidObjectId(projectId)) {
    res.status(400).json({ message: 'Invalid project id' });
    return null;
  }

  const project = await Project.findById(projectId);
  if (!project) {
    res.status(404).json({ message: 'Project not found' });
    return null;
  }

  if (project.user.toString() !== userId.toString()) {
    res.status(403).json({ message: 'Forbidden: you do not own this project' });
    return null;
  }

  return project;
};

module.exports = { signToken, getOwnedProject };
