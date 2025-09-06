const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const db = require('./src/database');
const { validateRequest, recommendationSchema } = require('./src/validation');
const { getRecommendedCourses, getAvailableTraits, getCourseStats } = require('./src/courseService');
const keepAliveService = require('./src/keepAlive');

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet());
app.use(cors());

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // limit each IP to 100 requests per windowMs
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again later'
  }
});

app.use(limiter);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path} - IP: ${req.ip}`);
  next();
});

/**
 * Health check endpoint
 */
app.get('/health', async (req, res) => {
  try {
    const dbStatus = await db.testConnection();
    const keepAliveStatus = keepAliveService.getStatus();
    
    res.json({
      success: true,
      message: 'Server is healthy',
      timestamp: new Date().toISOString(),
      database: dbStatus ? 'connected' : 'disconnected',
      keepAlive: keepAliveStatus
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Health check failed',
      error: error.message
    });
  }
});

/**
 * Get API information
 */
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Course Recommendation API',
    version: '1.0.0',
    endpoints: {
      'POST /api/recommendations': 'Get course recommendations based on RIASEC trait and location',
      'GET /api/traits': 'Get available RIASEC traits',
      'GET /api/stats': 'Get course statistics',
      'GET /health': 'Health check'
    },
    documentation: {
      'RIASEC Traits': {
        'R': 'Realistic - Practical, hands-on work',
        'I': 'Investigative - Research, analysis, problem-solving',
        'A': 'Artistic - Creative, expressive work',
        'S': 'Social - Helping, teaching, counseling',
        'E': 'Enterprising - Leadership, business, sales',
        'C': 'Conventional - Organized, detail-oriented work'
      }
    }
  });
});

/**
 * Get course recommendations
 * POST /api/recommendations
 * 
 * Request body:
 * {
 *   "RIASEC_trait": "R",
 *   "latitude": 45,
 *   "longitude": 45,
 *   "limit": 50 (optional),
 *   "weights": { (optional)
 *     "distance": 0.4,
 *     "collegeRating": 0.3,
 *     "courseRating": 0.3
 *   }
 * }
 */
app.post('/api/recommendations', validateRequest(recommendationSchema), async (req, res) => {
  try {
    const { 
      RIASEC_trait, 
      latitude, 
      longitude, 
      limit = 50, 
      weights = {} 
    } = req.body;

    console.log(`Getting recommendations for RIASEC trait: ${RIASEC_trait}, Location: (${latitude}, ${longitude})`);

    const recommendations = await getRecommendedCourses(
      RIASEC_trait,
      latitude,
      longitude,
      weights,
      limit
    );

    res.json({
      success: true,
      message: `Found ${recommendations.length} course recommendations`,
      data: recommendations,
      metadata: {
        requestedTrait: RIASEC_trait,
        userLocation: { latitude, longitude },
        totalResults: recommendations.length,
        weights: {
          distance: weights.distance || 0.4,
          collegeRating: weights.collegeRating || 0.3,
          courseRating: weights.courseRating || 0.3
        }
      }
    });

  } catch (error) {
    console.error('Error getting recommendations:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get course recommendations',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * Get available RIASEC traits
 */
app.get('/api/traits', async (req, res) => {
  try {
    const traits = await getAvailableTraits();
    
    res.json({
      success: true,
      message: 'Available RIASEC traits',
      data: traits,
      descriptions: {
        'R': 'Realistic - Practical, hands-on work',
        'I': 'Investigative - Research, analysis, problem-solving',
        'A': 'Artistic - Creative, expressive work',
        'S': 'Social - Helping, teaching, counseling',
        'E': 'Enterprising - Leadership, business, sales',
        'C': 'Conventional - Organized, detail-oriented work'
      }
    });

  } catch (error) {
    console.error('Error getting traits:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get RIASEC traits',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * Get course statistics
 */
app.get('/api/stats', async (req, res) => {
  try {
    const stats = await getCourseStats();
    
    res.json({
      success: true,
      message: 'Course statistics',
      data: stats
    });

  } catch (error) {
    console.error('Error getting stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get course statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * Handle 404 errors
 */
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found',
    availableEndpoints: [
      'POST /api/recommendations',
      'GET /api/traits',
      'GET /api/stats',
      'GET /health'
    ]
  });
});

/**
 * Global error handler
 */
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

/**
 * Start server
 */
async function startServer() {
  try {
    // Test database connection
    const isConnected = await db.testConnection();
    if (!isConnected) {
      console.error('❌ Failed to connect to database. Please check your DATABASE_URL in .env file');
      process.exit(1);
    }

    // Start keep-alive service
    keepAliveService.start();

    // Start server
    app.listen(PORT, () => {
      console.log(`\n🚀 Course Recommendation API is running on port ${PORT}`);
      console.log(`📱 API URL: http://localhost:${PORT}`);
      console.log(`🏥 Health check: http://localhost:${PORT}/health`);
      console.log(`📚 API docs: http://localhost:${PORT}/\n`);
      
      if (process.env.NODE_ENV === 'development') {
        console.log('📋 Example request:');
        console.log('curl -X POST http://localhost:' + PORT + '/api/recommendations \\');
        console.log('  -H "Content-Type: application/json" \\');
        console.log('  -d \'{"RIASEC_trait": "I", "latitude": 28.6139, "longitude": 77.2090}\'');
        console.log('');
      }
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

/**
 * Graceful shutdown
 */
process.on('SIGTERM', () => {
  console.log('\n📤 SIGTERM received, shutting down gracefully...');
  keepAliveService.stop();
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('\n📤 SIGINT received, shutting down gracefully...');
  keepAliveService.stop();
  process.exit(0);
});

// Start the server
startServer();

module.exports = app;
