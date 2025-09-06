# API Usage Examples

This document provides examples of how to use the Course Recommendation API.

## Base URL
```
http://localhost:3000
```

## Authentication
No authentication required for this API.

## Rate Limits
- 100 requests per 15 minutes per IP address

## Endpoints

### 1. Get Course Recommendations

**POST** `/api/recommendations`

Get personalized course recommendations based on RIASEC personality trait and location.

#### Request Body
```json
{
  "RIASEC_trait": "I",           // Required: R, I, A, S, E, or C
  "latitude": 28.6139,           // Required: User's latitude (-90 to 90)
  "longitude": 77.2090,          // Required: User's longitude (-180 to 180)
  "limit": 50,                   // Optional: Max results (1-100, default: 50)
  "weights": {                   // Optional: Custom scoring weights
    "distance": 0.4,             // Weight for distance (0-1, default: 0.4)
    "collegeRating": 0.3,        // Weight for college rating (0-1, default: 0.3)
    "courseRating": 0.3          // Weight for course rating (0-1, default: 0.3)
  }
}
```

#### Example Request
```bash
curl -X POST http://localhost:3000/api/recommendations \
  -H "Content-Type: application/json" \
  -d '{
    "RIASEC_trait": "I",
    "latitude": 28.6139,
    "longitude": 77.2090,
    "limit": 5
  }'
```

#### Example Response
```json
{
  "success": true,
  "message": "Found 5 course recommendations",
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
    "totalResults": 5,
    "weights": { "distance": 0.4, "collegeRating": 0.3, "courseRating": 0.3 }
  }
}
```

### 2. Get Available RIASEC Traits

**GET** `/api/traits`

Get all available RIASEC personality traits with descriptions.

#### Example Request
```bash
curl http://localhost:3000/api/traits
```

#### Example Response
```json
{
  "success": true,
  "message": "Available RIASEC traits",
  "data": ["A", "C", "E", "I", "R", "S"],
  "descriptions": {
    "R": "Realistic - Practical, hands-on work",
    "I": "Investigative - Research, analysis, problem-solving",
    "A": "Artistic - Creative, expressive work",
    "S": "Social - Helping, teaching, counseling",
    "E": "Enterprising - Leadership, business, sales",
    "C": "Conventional - Organized, detail-oriented work"
  }
}
```

### 3. Get Course Statistics

**GET** `/api/stats`

Get statistical information about courses and colleges in the database.

#### Example Request
```bash
curl http://localhost:3000/api/stats
```

#### Example Response
```json
{
  "success": true,
  "message": "Course statistics",
  "data": {
    "totalCourses": 632,
    "totalColleges": 37,
    "totalTraits": 6,
    "traitDistribution": [
      { "trait": "I", "count": 359 },
      { "trait": "S", "count": 75 },
      { "trait": "A", "count": 65 },
      { "trait": "R", "count": 54 },
      { "trait": "E", "count": 49 },
      { "trait": "C", "count": 30 }
    ]
  }
}
```

### 4. Health Check

**GET** `/health`

Check the health status of the API and database connection.

#### Example Request
```bash
curl http://localhost:3000/health
```

#### Example Response
```json
{
  "success": true,
  "message": "Server is healthy",
  "timestamp": "2025-09-06T02:32:23.749Z",
  "database": "connected",
  "keepAlive": {
    "isRunning": true,
    "intervalMinutes": 12,
    "nextRun": "2025-09-06T02:44:23.749Z"
  }
}
```

## RIASEC Personality Types

| Code | Type | Description | Example Careers |
|------|------|-------------|-----------------|
| **R** | Realistic | Practical, hands-on work | Engineer, Mechanic, Pilot |
| **I** | Investigative | Research, analysis, problem-solving | Scientist, Researcher, Analyst |
| **A** | Artistic | Creative, expressive work | Artist, Writer, Designer |
| **S** | Social | Helping, teaching, counseling | Teacher, Counselor, Nurse |
| **E** | Enterprising | Leadership, business, sales | Manager, Entrepreneur, Sales |
| **C** | Conventional | Organized, detail-oriented work | Accountant, Administrator, Clerk |

## Scoring Algorithm

The recommendation score is calculated using a weighted formula:

```
Score = (Distance Score × 0.4) + (College Rating × 0.3) + (Course Rating × 0.3)
```

- **Distance Score**: Higher scores for closer colleges (exponential decay)
- **College Rating**: Normalized college rating (1-5 scale)
- **Course Rating**: Normalized course rating (1-5 scale)

You can customize these weights using the `weights` parameter in the request.

## Error Responses

All error responses follow this format:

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

## Common Use Cases

### 1. Career Guidance Platform
```javascript
// Get recommendations for a student interested in investigation-type careers
const response = await fetch('http://localhost:3000/api/recommendations', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    RIASEC_trait: 'I',
    latitude: userLocation.lat,
    longitude: userLocation.lng,
    limit: 10
  })
});
```

### 2. Education Portal with Location Preference
```javascript
// Prioritize distance for local students
const response = await fetch('http://localhost:3000/api/recommendations', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    RIASEC_trait: 'A',
    latitude: 19.0760,  // Mumbai
    longitude: 72.8777,
    weights: {
      distance: 0.6,      // Higher weight for distance
      collegeRating: 0.2,
      courseRating: 0.2
    }
  })
});
```

### 3. Quality-focused Recommendations
```javascript
// Prioritize ratings over distance
const response = await fetch('http://localhost:3000/api/recommendations', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    RIASEC_trait: 'E',
    latitude: 12.9716,  // Bangalore
    longitude: 77.5946,
    weights: {
      distance: 0.2,
      collegeRating: 0.4,  // Higher weight for college rating
      courseRating: 0.4    // Higher weight for course rating
    }
  })
});
```

## Testing

Run the comprehensive test suite:

```bash
./test-api.sh
```

This will test all endpoints and demonstrate various use cases.
