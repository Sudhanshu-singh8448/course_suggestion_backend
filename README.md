# Course Recommendation API

A comprehensive Node.js REST API for providing personalized course recommendations based on RIASEC personality traits and geographic location.

## 🚀 Features

- 🎯 **RIASEC-based Recommendations**: Get course suggestions based on personality traits (Realistic, Investigative, Artistic, Social, Enterprising, Conventional)
- 📍 **Location-based Scoring**: Courses are ranked by distance from user location using Haversine formula
- ⭐ **Multi-factor Ranking**: Considers distance, college ratings, and course ratings with customizable weights
- 🔄 **Database Keep-alive**: Automatic background jobs to prevent database hibernation
- 🛡️ **Security**: Rate limiting, input validation, and secure headers
- 📊 **Analytics**: Course statistics and trait distribution
- 🌐 **Production Ready**: Configured for deployment on Render, Heroku, and other platforms

## 📦 Quick Start

### 1. Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd course_suggestion_backend

# Install dependencies
npm install

# Set up environment variables (see Environment Variables section)
```

### 2. Environment Variables

Create a `.env` file in the root directory:

```bash
# Database Configuration (Required)
DATABASE_URL=postgresql://username:password@host:5432/database

# Alternative Database Config (if not using DATABASE_URL)
DB_HOST=your-db-host
DB_PORT=5432
DB_NAME=your-database
DB_USER=your-username
DB_PASSWORD=your-password

# Server Configuration
PORT=3000
NODE_ENV=production
```

### 3. Database Setup

```bash
# Run database migration (creates table and imports CSV data)
npm run migrate
```

### 4. Start the Server

```bash
# Development mode
npm run dev

# Production mode
npm start
```

The API will be available at `http://localhost:3000`

## 🌐 Deployment

### Deploy to Render

1. **Fork/Clone this repository**
2. **Connect to Render:**
   - Go to [Render Dashboard](https://dashboard.render.com/)
   - Click "New" → "Web Service"
   - Connect your GitHub repository

3. **Configure the service:**
   - **Name:** `course-recommendation-api`
   - **Environment:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** `Free` or `Starter`

4. **Add Environment Variables:**
   ```
   DATABASE_URL=your_postgresql_connection_string
   NODE_ENV=production
   PORT=3000
   ```

5. **Deploy:** Click "Create Web Service"

Your API will be available at: `https://your-service-name.onrender.com`

### Deploy to Heroku

```bash
# Install Heroku CLI
# Login to Heroku
heroku login

# Create new app
heroku create your-app-name

# Set environment variables
heroku config:set DATABASE_URL=your_postgresql_url
heroku config:set NODE_ENV=production

# Deploy
git push heroku main
```

## API Endpoints

### POST `/api/recommendations`

Get course recommendations based on RIASEC trait and location.

**Request Body:**
```json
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

**Response:**
```json
{
  "success": true,
  "message": "Found 25 course recommendations",
  "data": [
    {
      "College_Name": "University of Delhi",
      "Latitude": 28.6899,
      "Longitude": 77.2101,
      "Course_Name": "M.Sc. Physics",
      "Degree_Level": "Master",
      "RIASEC_Trait": "I",
      "Potential_Professions": "Physicist, Data Scientist, Research Scientist",
      "College_Rating_Placeholder": 4.2,
      "Course_Rating_Placeholder": 4.5,
      "distance": 8.5,
      "score": 85.7
    }
  ],
  "metadata": {
    "requestedTrait": "I",
    "userLocation": { "latitude": 28.6139, "longitude": 77.2090 },
    "totalResults": 25,
    "weights": { "distance": 0.4, "collegeRating": 0.3, "courseRating": 0.3 }
  }
}
```

### GET `/api/traits`

Get available RIASEC traits with descriptions.

### GET `/api/stats`

Get course statistics including total courses, colleges, and trait distribution.

### GET `/health`

Health check endpoint with database and service status.

## RIASEC Personality Types

- **R (Realistic)**: Practical, hands-on work
- **I (Investigative)**: Research, analysis, problem-solving
- **A (Artistic)**: Creative, expressive work
- **S (Social)**: Helping, teaching, counseling
- **E (Enterprising)**: Leadership, business, sales
- **C (Conventional)**: Organized, detail-oriented work

## Scoring Algorithm

The recommendation score is calculated using weighted criteria:

1. **Distance Score (40% weight)**: Closer colleges get higher scores using exponential decay
2. **College Rating (30% weight)**: Normalized college rating (1-5 scale)
3. **Course Rating (30% weight)**: Normalized course rating (1-5 scale)

Formula: `Score = (Distance × 0.4) + (College Rating × 0.3) + (Course Rating × 0.3)`

## Environment Variables

```env
DATABASE_URL=your_postgresql_connection_string
PORT=3000
NODE_ENV=development
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
KEEP_ALIVE_INTERVAL=12
```

## Database Schema

```sql
CREATE TABLE courses (
  id SERIAL PRIMARY KEY,
  college_name VARCHAR(255) NOT NULL,
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  course_name VARCHAR(255) NOT NULL,
  degree_level VARCHAR(50) NOT NULL,
  riasec_trait VARCHAR(10) NOT NULL,
  potential_professions TEXT,
  college_rating_placeholder DECIMAL(3, 2),
  course_rating_placeholder DECIMAL(3, 2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Keep-alive Service

The API includes a background service that sends harmless queries to the database every 12 minutes to prevent it from sleeping (useful for free-tier databases like Neon).

## Security Features

- Rate limiting (100 requests per 15 minutes per IP)
- Input validation using Joi schema
- Security headers with Helmet
- CORS enabled
- Request sanitization

## Error Handling

All endpoints return consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "field": "RIASEC_trait",
      "message": "RIASEC_trait must be one of: R, I, A, S, E, C"
    }
  ]
}
```

## Development

```bash
# Install dependencies
npm install

# Run in development mode with auto-reload
npm run dev

# Run migration
npm run migrate
```

## Production Deployment

1. Set production environment variables
2. Run database migration
3. Start the server with `npm start`
4. Configure reverse proxy (nginx/Apache) if needed
5. Set up SSL certificate
6. Configure monitoring and logging

## Technologies Used

- **Express.js**: Web framework
- **PostgreSQL**: Database
- **node-postgres (pg)**: Database client
- **csv-parser**: CSV file parsing
- **node-cron**: Background job scheduling
- **Joi**: Input validation
- **Helmet**: Security headers
- **CORS**: Cross-origin resource sharing
- **express-rate-limit**: Rate limiting

## License

ISC
