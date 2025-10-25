// server.js
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const jwt = require('jsonwebtoken');
const path = require('path');

// Import models
const Team = require('./models/Team');
const User = require('./models/User');


// Import middleware
const {
  authenticateToken,
  requireAdmin,
  requireMentor,
  optionalAuth,
  authLimiter,
  generalLimiter,
  validateSignup,
  validateLogin,
  errorHandler
} = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 5000;

// ================= Middleware =================
app.use(helmet());
app.use(cors({
  origin: true, // allows all origins dynamically
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(generalLimiter);

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// ================= MongoDB Connection =================
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGO_URI;

    if (!mongoURI) throw new Error('MONGO_URI environment variable is not defined');

    console.log('Connecting to MongoDB Atlas...');

    await mongoose.connect(mongoURI, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });

    mongoose.set('bufferCommands', false);

    console.log('✅ MongoDB Atlas connected successfully');

    // Connection event listeners
    mongoose.connection.on('error', (err) => console.error('❌ MongoDB connection error:', err));
    mongoose.connection.on('disconnected', () => console.warn('⚠️ MongoDB disconnected'));
    mongoose.connection.on('reconnected', () => console.log('🔄 MongoDB reconnected'));

    // Initialize Google Sheets if configured

  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    process.exit(1);
  }
};

// ================= Authentication Routes =================

// Register new user
app.post('/auth/register', authLimiter, validateSignup, async (req, res) => {
  try {
    const { username, email, password, firstName, lastName, role, phone, rollNumber, department, section, year } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ username: username.toLowerCase() }, { email: email.toLowerCase() }]
    });

    if (existingUser) {
      return res.status(409).json({
        error: 'User Already Exists',
        message: 'Username or email already registered'
      });
    }

    // Create new user
    const user = new User({
      username: username.toLowerCase(),
      email: email.toLowerCase(),
      password,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      role,
      phone: phone?.trim(),
      rollNumber: rollNumber?.trim(),
      department: department?.trim(),
      section: section?.trim(),
      year: year?.trim()
    });

    await user.save();


    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: user.toJSON()
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      error: 'Registration Failed',
      message: 'Failed to create user account'
    });
  }
});

// Login user
app.post('/auth/login', authLimiter, validateLogin, async (req, res) => {
  try {
    const { username, password } = req.body;

    // Find user by username or email
    const user = await User.findOne({
      $or: [
        { username: username.toLowerCase() },
        { email: username.toLowerCase() }
      ]
    }).select('+password');

    if (!user || !user.isActive) {
      return res.status(401).json({
        error: 'Invalid Credentials',
        message: 'Username or password is incorrect'
      });
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        error: 'Invalid Credentials',
        message: 'Username or password is incorrect'
      });
    }

    // Update last login
    await user.updateLastLogin();

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: user.toJSON()
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      error: 'Login Failed',
      message: 'Failed to authenticate user'
    });
  }
});

// Get current user profile
app.get('/auth/profile', authenticateToken, async (req, res) => {
  try {
    res.json({
      user: req.user.toJSON()
    });
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({
      error: 'Profile Error',
      message: 'Failed to fetch user profile'
    });
  }
});

// Update user profile
app.put('/auth/profile', authenticateToken, async (req, res) => {
  try {
    const { firstName, lastName, phone, rollNumber, department, section, year } = req.body;

    const updateData = {};
    if (firstName) updateData.firstName = firstName.trim();
    if (lastName) updateData.lastName = lastName.trim();
    if (phone) updateData.phone = phone.trim();
    if (rollNumber) updateData.rollNumber = rollNumber.trim();
    if (department) updateData.department = department.trim();
    if (section) updateData.section = section.trim();
    if (year) updateData.year = year.trim();

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updateData,
      { new: true, runValidators: true }
    );


    res.json({
      message: 'Profile updated successfully',
      user: user.toJSON()
    });

  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({
      error: 'Update Failed',
      message: 'Failed to update user profile'
    });
  }
});

// ================= Team Routes =================

// Get all teams (with optional authentication)
app.get('/teams', optionalAuth, async (req, res) => {
  try {
    const teams = await Team.find()
      .populate('createdBy', 'username firstName lastName')
      .sort({ createdAt: -1 });
    
    res.json(teams);
  } catch (err) {
    console.error('Error fetching teams:', err);
    res.status(500).json({ 
      error: 'Internal Server Error',
      message: 'Failed to fetch teams'
    });
  }
});

// Get team by ID
app.get('/teams/:id', optionalAuth, async (req, res) => {
  try {
    const team = await Team.findById(req.params.id)
      .populate('createdBy', 'username firstName lastName');
    
    if (!team) {
      return res.status(404).json({ 
        error: 'Team not found',
        message: 'The requested team does not exist'
      });
    }
    
    res.json(team);
  } catch (err) {
    console.error('Error fetching team:', err);
    if (err.name === 'CastError') {
      return res.status(400).json({ 
        error: 'Invalid ID',
        message: 'The provided team ID is not valid'
      });
    }
    res.status(500).json({ 
      error: 'Internal Server Error',
      message: 'Failed to fetch team'
    });
  }
});

// Create new team (mentor/admin only)
app.post('/teams', authenticateToken, requireMentor, async (req, res) => {
  try {
    const { name, players, logo } = req.body;
    
    // Validation
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return res.status(400).json({ 
        error: 'Validation Error',
        message: 'Team name is required and must be a non-empty string'
      });
    }
    
    if (players && (!Array.isArray(players) || players.length > 10)) {
      return res.status(400).json({ 
        error: 'Validation Error',
        message: 'Players must be an array with maximum 10 players'
      });
    }
    
    // Check for duplicate team name
    const existingTeam = await Team.findOne({ name: name.trim() });
    if (existingTeam) {
      return res.status(409).json({ 
        error: 'Conflict',
        message: 'A team with this name already exists'
      });
    }
    
    const newTeam = new Team({ 
      name: name.trim(), 
      players: players || [],
      logo: logo || { name: 'Lions', emoji: '🦁', color: '#f59e0b' },
      createdBy: req.user._id
    });
    
    await newTeam.save();
    await newTeam.populate('createdBy', 'username firstName lastName');
    console.log(`✅ Team created: ${newTeam.name} (ID: ${newTeam._id})`);
    res.status(201).json(newTeam);
    
  } catch (err) {
    console.error('Error creating team:', err);
    if (err.name === 'ValidationError') {
      return res.status(400).json({ 
        error: 'Validation Error',
        message: err.message
      });
    }
    res.status(500).json({ 
      error: 'Internal Server Error',
      message: 'Failed to create team'
    });
  }
});

// Update team (mentor/admin only)
app.put('/teams/:id', authenticateToken, requireMentor, async (req, res) => {
  try {
    const { name, players, logo } = req.body;
    
    // Validation
    if (name !== undefined && (typeof name !== 'string' || name.trim().length === 0)) {
      return res.status(400).json({ 
        error: 'Validation Error',
        message: 'Team name must be a non-empty string'
      });
    }
    
    if (players && (!Array.isArray(players) || players.length > 10)) {
      return res.status(400).json({ 
        error: 'Validation Error',
        message: 'Players must be an array with maximum 10 players'
      });
    }
    
    // Check for duplicate team name (if name is being updated)
    if (name) {
      const existingTeam = await Team.findOne({ 
        name: name.trim(), 
        _id: { $ne: req.params.id } 
      });
      if (existingTeam) {
        return res.status(409).json({ 
          error: 'Conflict',
          message: 'A team with this name already exists'
        });
      }
    }
    
    const updateData = {};
    if (name !== undefined) updateData.name = name.trim();
    if (players !== undefined) updateData.players = players;
    if (logo !== undefined) updateData.logo = logo;
    
    const team = await Team.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('createdBy', 'username firstName lastName');
    
    if (!team) {
      return res.status(404).json({ 
        error: 'Team not found',
        message: 'The requested team does not exist'
      });
    }
    
    console.log(`✅ Team updated: ${team.name} (ID: ${team._id})`);
    res.json(team);
    
  } catch (err) {
    console.error('Error updating team:', err);
    if (err.name === 'CastError') {
      return res.status(400).json({ 
        error: 'Invalid ID',
        message: 'The provided team ID is not valid'
      });
    }
    if (err.name === 'ValidationError') {
      return res.status(400).json({ 
        error: 'Validation Error',
        message: err.message
      });
    }
    res.status(500).json({ 
      error: 'Internal Server Error',
      message: 'Failed to update team'
    });
  }
});

// Delete team (admin only)
app.delete('/teams/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const team = await Team.findById(req.params.id);
    
    if (!team) {
      return res.status(404).json({ 
        error: 'Team not found',
        message: 'The requested team does not exist'
      });
    }
    await Team.findByIdAndDelete(req.params.id);
    
    console.log(`✅ Team deleted: ${team.name} (ID: ${team._id})`);
    res.json({ 
      success: true,
      message: 'Team deleted successfully',
      deletedTeam: { id: team._id, name: team.name }
    });
    
  } catch (err) {
    console.error('Error deleting team:', err);
    if (err.name === 'CastError') {
      return res.status(400).json({ 
        error: 'Invalid ID',
        message: 'The provided team ID is not valid'
      });
    }
    res.status(500).json({ 
      error: 'Internal Server Error',
      message: 'Failed to delete team'
    });
  }
});

// ================= Admin Routes =================

// Get all users (admin only)
app.get('/admin/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch users'
    });
  }
});

// Update user role (admin only)
app.put('/admin/users/:id/role', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { role } = req.body;
    
    if (!['admin', 'mentor', 'player'].includes(role)) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Role must be admin, mentor, or player'
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        error: 'User Not Found',
        message: 'The requested user does not exist'
      });
    }


    res.json({
      message: 'User role updated successfully',
      user
    });

  } catch (error) {
    console.error('Error updating user role:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to update user role'
    });
  }
});


// ================= Health Check =================
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'
  });
});

// ================= Error Handling =================
app.use(errorHandler);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.originalUrl} not found`
  });
});

// ================= Graceful Shutdown =================
process.on('SIGINT', async () => {
  console.log('\n🛑 Received SIGINT. Graceful shutdown...');
  try {
    await mongoose.connection.close();
    console.log('✅ MongoDB connection closed');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error during shutdown:', err);
    process.exit(1);
  }
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 Received SIGTERM. Graceful shutdown...');
  try {
    await mongoose.connection.close();
    console.log('✅ MongoDB connection closed');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error during shutdown:', err);
    process.exit(1);
  }
});

// ================= Start Server =================
const startServer = async () => {
  try {
    await connectDB();
    
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📊 Health check: http://localhost:${PORT}/health`);
      console.log(`🌐 API base URL: http://localhost:${PORT}`);
      console.log(`📅 Started at: ${new Date().toISOString()}`);
    });
    
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();