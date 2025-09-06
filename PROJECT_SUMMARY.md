# 🎓 Course Recommendation API - Project Summary

## ✅ Completed Features

### 🎯 Core Functionality
- ✅ **POST /api/recommendations** - Get personalized course recommendations
- ✅ **RIASEC Personality Matching** - Filter courses by 6 personality types (R, I, A, S, E, C)
- ✅ **Location-based Scoring** - Uses Haversine formula for distance calculations
- ✅ **Multi-factor Ranking** - Weighted scoring system combining distance, college ratings, and course ratings
- ✅ **Customizable Weights** - Users can adjust scoring priorities

### 📊 Additional Endpoints
- ✅ **GET /api/traits** - Available RIASEC traits with descriptions
- ✅ **GET /api/stats** - Course and college statistics
- ✅ **GET /health** - Health check with database status
- ✅ **GET /** - API documentation and information

### 🗄️ Database & Migration
- ✅ **PostgreSQL Integration** - Connected to Neon database
- ✅ **Automated Migration** - CSV to database migration script
- ✅ **Data Transformation** - Maps full RIASEC names to single letters
- ✅ **Random Rating Generation** - Fills missing ratings with realistic values
- ✅ **Database Indexes** - Optimized queries with proper indexing

### 🔄 Keep-Alive Service
- ✅ **Background Job** - Prevents database hibernation every 12 minutes
- ✅ **Configurable Interval** - Adjustable through environment variables
- ✅ **Health Monitoring** - Status reporting in health endpoint

### 🛡️ Security & Validation
- ✅ **Input Validation** - Joi schema validation for all inputs
- ✅ **Rate Limiting** - 100 requests per 15 minutes per IP
- ✅ **Security Headers** - Helmet.js security middleware
- ✅ **CORS Support** - Cross-origin resource sharing enabled
- ✅ **Error Handling** - Comprehensive error responses

### 📋 Documentation & Testing
- ✅ **Comprehensive README** - Setup and usage instructions
- ✅ **API Examples** - Detailed endpoint documentation
- ✅ **Test Suite** - Automated testing script
- ✅ **Deployment Script** - Production deployment automation

## 🏗️ Architecture

```
📁 course_Suggestion_backend/
├── 📄 package.json                 # Dependencies and scripts
├── 📄 .env                         # Environment variables
├── 📄 index.js                     # Main application server
├── 📄 course.csv                   # Source data
├── 📁 src/
│   ├── 📄 database.js              # Database connection
│   ├── 📄 utils.js                 # Utility functions (Haversine, scoring)
│   ├── 📄 validation.js            # Input validation schemas
│   ├── 📄 courseService.js         # Course recommendation logic
│   └── 📄 keepAlive.js             # Database keep-alive service
├── 📁 scripts/
│   └── 📄 migrate.js               # Database migration script
├── 📄 test-api.sh                  # API testing script
├── 📄 deploy.sh                    # Production deployment script
├── 📄 README.md                    # Project documentation
└── 📄 API_EXAMPLES.md              # API usage examples
```

## 🔢 Database Schema

```sql
CREATE TABLE courses (
  id SERIAL PRIMARY KEY,
  college_name VARCHAR(255) NOT NULL,
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  course_name VARCHAR(255) NOT NULL,
  degree_level VARCHAR(50) NOT NULL,
  riasec_trait VARCHAR(1) NOT NULL,
  potential_professions TEXT,
  college_rating_placeholder DECIMAL(3, 2),
  course_rating_placeholder DECIMAL(3, 2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 📈 Statistics
- **632 Courses** across **37 Colleges**
- **6 RIASEC Traits** supported
- **359 Investigative** courses (most popular)
- **75 Social** courses
- **65 Artistic** courses
- **54 Realistic** courses
- **49 Enterprising** courses
- **30 Conventional** courses

## 🧮 Scoring Algorithm

```javascript
Score = (Distance Score × 0.4) + (College Rating × 0.3) + (Course Rating × 0.3)
```

- **Distance Score**: Exponential decay function (closer = higher score)
- **College Rating**: Normalized 1-5 scale to 0-100
- **Course Rating**: Normalized 1-5 scale to 0-100
- **Final Score**: 0-100 scale, rounded to 2 decimal places

## 🌐 API Endpoints

### Primary Endpoint
```http
POST /api/recommendations
Content-Type: application/json

{
  "RIASEC_trait": "I",
  "latitude": 28.6139,
  "longitude": 77.2090,
  "limit": 50,
  "weights": {
    "distance": 0.4,
    "collegeRating": 0.3,
    "courseRating": 0.3
  }
}
```

### Supporting Endpoints
- `GET /api/traits` - Available personality traits
- `GET /api/stats` - Database statistics
- `GET /health` - System health check
- `GET /` - API documentation

## 🚀 Deployment

### Quick Start
```bash
# Install dependencies
npm install

# Run migration
npm run migrate

# Start server
npm start
```

### Production Deployment
```bash
# Use deployment script
./deploy.sh

# Or manual deployment
NODE_ENV=production npm start
```

## 🔧 Configuration

### Environment Variables
```env
DATABASE_URL=postgresql://user:pass@host:port/db
PORT=3000
NODE_ENV=development
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
KEEP_ALIVE_INTERVAL=12
```

## 🧪 Testing

### Run Test Suite
```bash
./test-api.sh
```

### Manual Testing
```bash
# Health check
curl http://localhost:3000/health

# Get recommendations
curl -X POST http://localhost:3000/api/recommendations \
  -H "Content-Type: application/json" \
  -d '{"RIASEC_trait": "I", "latitude": 28.6139, "longitude": 77.2090}'
```

## 🎯 Key Features Demonstration

### 1. Location-based Recommendations
The API calculates distances and prioritizes nearby colleges:
- Delhi user gets Delhi University recommendations first
- Mumbai user gets Mumbai area colleges prioritized

### 2. Personality Matching
Each RIASEC trait returns relevant courses:
- **I (Investigative)**: Physics, Computer Science, Research
- **A (Artistic)**: Design, Literature, Journalism
- **S (Social)**: Education, Psychology, Social Work

### 3. Flexible Scoring
Users can customize weights:
- Distance-heavy: `{"distance": 0.6, "collegeRating": 0.2, "courseRating": 0.2}`
- Quality-focused: `{"distance": 0.2, "collegeRating": 0.4, "courseRating": 0.4}`

### 4. Database Keep-alive
Automatic background pings every 12 minutes prevent database hibernation.

## 🔍 Example Request & Response

**Request:**
```json
{
  "RIASEC_trait": "I",
  "latitude": 28.6139,
  "longitude": 77.2090,
  "limit": 3
}
```

**Response:**
```json
{
  "success": true,
  "message": "Found 3 course recommendations",
  "data": [
    {
      "College_Name": "University of Delhi",
      "Course_Name": "M.Sc. Physics",
      "Degree_Level": "Master",
      "Potential_Professions": "Physicist, Data Scientist, Research Scientist",
      "score": 95.41,
      "distance": 8.45
    }
  ]
}
```

## 🎉 Success Metrics

✅ **All requirements met:**
- POST endpoint with JSON input ✅
- RIASEC trait filtering ✅
- Location-based scoring with Haversine formula ✅
- Multi-factor weighted scoring ✅
- Ranked JSON response ✅
- Database keep-alive service ✅
- Secure input validation ✅
- Clear documentation ✅

✅ **Production-ready features:**
- Comprehensive error handling
- Rate limiting and security
- Scalable architecture
- Easy deployment
- Health monitoring

The Course Recommendation API is now fully functional and ready for production use! 🚀
