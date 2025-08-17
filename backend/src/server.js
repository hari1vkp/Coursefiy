const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Initialize database
require('./database');

// Import routes
const authRoutes = require('./routes/auth');
const youtubeRoutes = require('./routes/youtube');
const courseRoutes = require('./routes/courses');
const lessonRoutes = require('./routes/lessons');
const progressRoutes = require('./routes/progress');

const app = express();
const PORT = process.env.PORT || 3002;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/youtube', youtubeRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/lessons', lessonRoutes);
app.use('/api/progress', progressRoutes);

// Basic health check route
app.get('/api/health', (req, res) => {
  res.json({ 
    message: 'Courseify API is running!',
    timestamp: new Date().toISOString()
  });
});

// Test database connection
app.get('/api/test-db', async (req, res) => {
  try {
    const { dbHelpers } = require('./database');
    const result = await dbHelpers.query('SELECT COUNT(*) as count FROM users');
    res.json({ 
      message: 'Database connected successfully',
      userCount: result[0].count
    });
  } catch (error) {
    res.status(500).json({ 
      error: 'Database connection failed',
      details: error.message
    });
  }
});

// Test protected route
const { authenticateToken } = require('./middleware/auth');
app.get('/api/test-auth', authenticateToken, (req, res) => {
  res.json({
    success: true,
    message: 'Authentication working!',
    user: {
      id: req.user.id,
      email: req.user.email
    }
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});