# Course Recommendation API - Flutter Integration Guide

This comprehensive guide provides all the information needed to integrate the Course Recommendation API with a Flutter application. This API provides personalized course recommendations based on RIASEC personality traits and geographic location.

## 📋 Table of Contents
1. [API Overview](#api-overview)
2. [Server Information](#server-information)
3. [Authentication](#authentication)
4. [API Endpoints](#api-endpoints)
5. [Flutter Integration Examples](#flutter-integration-examples)
6. [Error Handling](#error-handling)
7. [Best Practices](#best-practices)
8. [Data Models](#data-models)
9. [Testing](#testing)

## 🌐 API Overview

**Base URL (Local):** `http://localhost:3000`
**Base URL (Production):** `https://your-app-name.onrender.com`

**API Type:** RESTful API
**Data Format:** JSON
**Authentication:** None required
**Rate Limiting:** 100 requests per 15 minutes per IP

## 🖥️ Server Information

### Server Status
- **Total Courses:** 632
- **Total Colleges:** 37
- **Supported RIASEC Traits:** 6 (R, I, A, S, E, C)
- **Database:** PostgreSQL (hosted on Neon)
- **Keep-alive Service:** Automatic (every 12 minutes)

### Server Features
- ✅ Geographic distance calculation (Haversine formula)
- ✅ Multi-factor scoring system
- ✅ Customizable recommendation weights
- ✅ Input validation and error handling
- ✅ Rate limiting for API protection
- ✅ Health monitoring

## 🔐 Authentication
**No authentication required** - This is a public API.

## 📡 API Endpoints

### 1. Health Check
**Purpose:** Check if the server and database are running properly

```http
GET /health
```

**Response Example:**
```json
{
  "success": true,
  "message": "Server is healthy",
  "timestamp": "2025-09-06T09:32:23.749Z",
  "database": "connected",
  "keepAlive": {
    "isRunning": true,
    "intervalMinutes": 12,
    "nextRun": "2025-09-06T02:44:23.749Z"
  }
}
```

**Flutter Usage:**
```dart
// Use this endpoint to check connectivity before making other requests
Future<bool> checkServerHealth() async {
  try {
    final response = await http.get(Uri.parse('$baseUrl/health'));
    return response.statusCode == 200;
  } catch (e) {
    return false;
  }
}
```

### 2. Get Course Recommendations (Primary Endpoint)
**Purpose:** Get personalized course recommendations based on personality and location

```http
POST /api/recommendations
Content-Type: application/json
```

**Request Body Schema:**
```json
{
  "RIASEC_trait": "string",      // Required: "R"|"I"|"A"|"S"|"E"|"C"
  "latitude": number,            // Required: -90 to 90
  "longitude": number,           // Required: -180 to 180
  "limit": number,               // Optional: 1-500, default: 50
  "weights": {                   // Optional: Custom scoring weights
    "distance": number,          // 0-1, default: 0.4
    "collegeRating": number,     // 0-1, default: 0.3
    "courseRating": number       // 0-1, default: 0.3
  }
}
```

**Request Example:**
```json
{
  "RIASEC_trait": "I",
  "latitude": 28.6139,
  "longitude": 77.2090,
  "limit": 10
}
```

**Response Example:**
```json
{
  "success": true,
  "message": "Found 10 course recommendations",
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
      "distance": 8.45,
      "score": 95.41
    }
  ],
  "metadata": {
    "requestedTrait": "I",
    "userLocation": {"latitude": 28.6139, "longitude": 77.2090},
    "totalResults": 10,
    "weights": {"distance": 0.4, "collegeRating": 0.3, "courseRating": 0.3}
  }
}
```

**Flutter Usage:**
```dart
Future<List<CourseRecommendation>> getRecommendations({
  required String riasecTrait,
  required double latitude,
  required double longitude,
  int limit = 50,
  Map<String, double>? weights,
}) async {
  final requestBody = {
    'RIASEC_trait': riasecTrait,
    'latitude': latitude,
    'longitude': longitude,
    'limit': limit,
    if (weights != null) 'weights': weights,
  };

  final response = await http.post(
    Uri.parse('$baseUrl/api/recommendations'),
    headers: {'Content-Type': 'application/json'},
    body: json.encode(requestBody),
  );

  if (response.statusCode == 200) {
    final data = json.decode(response.body);
    return (data['data'] as List)
        .map((item) => CourseRecommendation.fromJson(item))
        .toList();
  } else {
    throw Exception('Failed to get recommendations');
  }
}
```

### 3. Get Available RIASEC Traits
**Purpose:** Get all supported personality traits with descriptions

```http
GET /api/traits
```

**Response Example:**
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

**Flutter Usage:**
```dart
Future<Map<String, String>> getRiasecTraits() async {
  final response = await http.get(Uri.parse('$baseUrl/api/traits'));
  
  if (response.statusCode == 200) {
    final data = json.decode(response.body);
    return Map<String, String>.from(data['descriptions']);
  } else {
    throw Exception('Failed to get RIASEC traits');
  }
}
```

### 4. Get Statistics
**Purpose:** Get database statistics and trait distribution

```http
GET /api/stats
```

**Response Example:**
```json
{
  "success": true,
  "message": "Course statistics",
  "data": {
    "totalCourses": 632,
    "totalColleges": 37,
    "totalTraits": 6,
    "traitDistribution": [
      {"trait": "I", "count": 359},
      {"trait": "S", "count": 75},
      {"trait": "A", "count": 65},
      {"trait": "R", "count": 54},
      {"trait": "E", "count": 49},
      {"trait": "C", "count": 30}
    ]
  }
}
```

**Flutter Usage:**
```dart
Future<CourseStatistics> getStatistics() async {
  final response = await http.get(Uri.parse('$baseUrl/api/stats'));
  
  if (response.statusCode == 200) {
    final data = json.decode(response.body);
    return CourseStatistics.fromJson(data['data']);
  } else {
    throw Exception('Failed to get statistics');
  }
}
```

### 5. API Documentation
**Purpose:** Get API information and endpoint descriptions

```http
GET /
```

**Response:** Returns API documentation and available endpoints.

## 📱 Flutter Integration Examples

### Complete API Service Class
```dart
import 'dart:convert';
import 'package:http/http.dart' as http;

class CourseRecommendationService {
  static const String baseUrl = 'https://your-app-name.onrender.com';
  
  // Health check
  Future<bool> isServerHealthy() async {
    try {
      final response = await http.get(
        Uri.parse('$baseUrl/health'),
        headers: {'Accept': 'application/json'},
      ).timeout(const Duration(seconds: 10));
      
      return response.statusCode == 200;
    } catch (e) {
      print('Health check failed: $e');
      return false;
    }
  }
  
  // Get recommendations
  Future<RecommendationResponse> getRecommendations({
    required String riasecTrait,
    required double latitude,
    required double longitude,
    int limit = 50,
    RecommendationWeights? weights,
  }) async {
    final requestBody = {
      'RIASEC_trait': riasecTrait,
      'latitude': latitude,
      'longitude': longitude,
      'limit': limit,
      if (weights != null) 'weights': weights.toJson(),
    };

    try {
      final response = await http.post(
        Uri.parse('$baseUrl/api/recommendations'),
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: json.encode(requestBody),
      ).timeout(const Duration(seconds: 30));

      final responseData = json.decode(response.body);

      if (response.statusCode == 200 && responseData['success']) {
        return RecommendationResponse.fromJson(responseData);
      } else {
        throw ApiException(
          statusCode: response.statusCode,
          message: responseData['message'] ?? 'Unknown error',
          errors: responseData['errors'],
        );
      }
    } catch (e) {
      if (e is ApiException) rethrow;
      throw ApiException(
        statusCode: 0,
        message: 'Network error: $e',
      );
    }
  }
  
  // Get RIASEC traits
  Future<Map<String, String>> getRiasecTraits() async {
    try {
      final response = await http.get(
        Uri.parse('$baseUrl/api/traits'),
        headers: {'Accept': 'application/json'},
      ).timeout(const Duration(seconds: 10));

      if (response.statusCode == 200) {
        final data = json.decode(response.body);
        return Map<String, String>.from(data['descriptions']);
      } else {
        throw Exception('Failed to load RIASEC traits');
      }
    } catch (e) {
      throw Exception('Network error: $e');
    }
  }
  
  // Get statistics
  Future<CourseStatistics> getStatistics() async {
    try {
      final response = await http.get(
        Uri.parse('$baseUrl/api/stats'),
        headers: {'Accept': 'application/json'},
      ).timeout(const Duration(seconds: 10));

      if (response.statusCode == 200) {
        final data = json.decode(response.body);
        return CourseStatistics.fromJson(data['data']);
      } else {
        throw Exception('Failed to load statistics');
      }
    } catch (e) {
      throw Exception('Network error: $e');
    }
  }
}
```

### Usage in Flutter Widget
```dart
class RecommendationsPage extends StatefulWidget {
  @override
  _RecommendationsPageState createState() => _RecommendationsPageState();
}

class _RecommendationsPageState extends State<RecommendationsPage> {
  final CourseRecommendationService _service = CourseRecommendationService();
  List<CourseRecommendation> _recommendations = [];
  bool _isLoading = false;
  String? _error;

  Future<void> _loadRecommendations() async {
    setState(() {
      _isLoading = true;
      _error = null;
    });

    try {
      // Check server health first
      if (!await _service.isServerHealthy()) {
        throw Exception('Server is not available');
      }

      // Get user location (implement location service)
      final position = await _getCurrentPosition();
      
      final response = await _service.getRecommendations(
        riasecTrait: 'I', // Get from user input
        latitude: position.latitude,
        longitude: position.longitude,
        limit: 20,
      );

      setState(() {
        _recommendations = response.data;
        _isLoading = false;
      });
    } catch (e) {
      setState(() {
        _error = e.toString();
        _isLoading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Course Recommendations')),
      body: _buildBody(),
      floatingActionButton: FloatingActionButton(
        onPressed: _loadRecommendations,
        child: Icon(Icons.refresh),
      ),
    );
  }

  Widget _buildBody() {
    if (_isLoading) {
      return Center(child: CircularProgressIndicator());
    }
    
    if (_error != null) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.error, size: 64, color: Colors.red),
            SizedBox(height: 16),
            Text('Error: $_error'),
            SizedBox(height: 16),
            ElevatedButton(
              onPressed: _loadRecommendations,
              child: Text('Retry'),
            ),
          ],
        ),
      );
    }

    return ListView.builder(
      itemCount: _recommendations.length,
      itemBuilder: (context, index) {
        final recommendation = _recommendations[index];
        return Card(
          margin: EdgeInsets.all(8),
          child: ListTile(
            title: Text(recommendation.courseName),
            subtitle: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(recommendation.collegeName),
                Text('Score: ${recommendation.score.toStringAsFixed(1)}'),
                Text('Distance: ${recommendation.distance.toStringAsFixed(1)} km'),
              ],
            ),
            trailing: Chip(
              label: Text(recommendation.degreeLevel),
            ),
          ),
        );
      },
    );
  }
}
```

## 🚨 Error Handling

### Common Error Responses
```json
{
  "success": false,
  "message": "Validation error",
  "errors": [
    {
      "field": "RIASEC_trait",
      "message": "RIASEC_trait must be one of: R, I, A, S, E, C"
    }
  ]
}
```

### Error Types and Handling
1. **Validation Errors (400):** Invalid input data
2. **Rate Limiting (429):** Too many requests
3. **Server Errors (500):** Internal server issues
4. **Network Errors:** Connection issues

```dart
class ApiException implements Exception {
  final int statusCode;
  final String message;
  final List<dynamic>? errors;

  ApiException({
    required this.statusCode,
    required this.message,
    this.errors,
  });

  @override
  String toString() {
    if (errors != null && errors!.isNotEmpty) {
      return '${errors![0]['message']}';
    }
    return message;
  }
}
```

## 📋 Data Models

### CourseRecommendation Model
```dart
class CourseRecommendation {
  final String collegeName;
  final double latitude;
  final double longitude;
  final String courseName;
  final String degreeLevel;
  final String riasecTrait;
  final String potentialProfessions;
  final double collegeRating;
  final double courseRating;
  final double distance;
  final double score;

  CourseRecommendation({
    required this.collegeName,
    required this.latitude,
    required this.longitude,
    required this.courseName,
    required this.degreeLevel,
    required this.riasecTrait,
    required this.potentialProfessions,
    required this.collegeRating,
    required this.courseRating,
    required this.distance,
    required this.score,
  });

  factory CourseRecommendation.fromJson(Map<String, dynamic> json) {
    return CourseRecommendation(
      collegeName: json['College_Name'],
      latitude: json['Latitude'].toDouble(),
      longitude: json['Longitude'].toDouble(),
      courseName: json['Course_Name'],
      degreeLevel: json['Degree_Level'],
      riasecTrait: json['RIASEC_Trait'],
      potentialProfessions: json['Potential_Professions'],
      collegeRating: json['College_Rating_Placeholder'].toDouble(),
      courseRating: json['Course_Rating_Placeholder'].toDouble(),
      distance: json['distance'].toDouble(),
      score: json['score'].toDouble(),
    );
  }
}
```

### RecommendationResponse Model
```dart
class RecommendationResponse {
  final bool success;
  final String message;
  final List<CourseRecommendation> data;
  final RecommendationMetadata metadata;

  RecommendationResponse({
    required this.success,
    required this.message,
    required this.data,
    required this.metadata,
  });

  factory RecommendationResponse.fromJson(Map<String, dynamic> json) {
    return RecommendationResponse(
      success: json['success'],
      message: json['message'],
      data: (json['data'] as List)
          .map((item) => CourseRecommendation.fromJson(item))
          .toList(),
      metadata: RecommendationMetadata.fromJson(json['metadata']),
    );
  }
}
```

### RecommendationWeights Model
```dart
class RecommendationWeights {
  final double distance;
  final double collegeRating;
  final double courseRating;

  RecommendationWeights({
    this.distance = 0.4,
    this.collegeRating = 0.3,
    this.courseRating = 0.3,
  });

  Map<String, dynamic> toJson() {
    return {
      'distance': distance,
      'collegeRating': collegeRating,
      'courseRating': courseRating,
    };
  }
}
```

## 🎯 Best Practices

### 1. Network Calls
- Always use timeouts (10-30 seconds)
- Implement retry logic for failed requests
- Check server health before making requests
- Handle network connectivity issues

### 2. Error Handling
- Provide user-friendly error messages
- Log detailed errors for debugging
- Implement graceful degradation
- Show loading states

### 3. Performance
- Cache RIASEC traits data (rarely changes)
- Implement pagination for large result sets
- Use appropriate request limits
- Consider implementing search debouncing

### 4. User Experience
- Show loading indicators
- Provide offline fallbacks
- Implement pull-to-refresh
- Cache recent recommendations

## 🔍 Testing

### Test Server Connectivity
```dart
void main() {
  test('Server health check', () async {
    final service = CourseRecommendationService();
    final isHealthy = await service.isServerHealthy();
    expect(isHealthy, true);
  });

  test('Get recommendations', () async {
    final service = CourseRecommendationService();
    final response = await service.getRecommendations(
      riasecTrait: 'I',
      latitude: 28.6139,
      longitude: 77.2090,
      limit: 5,
    );
    expect(response.data.length, 5);
    expect(response.success, true);
  });
}
```

## 🌍 RIASEC Personality Types Reference

| Code | Type | Description | Example Careers |
|------|------|-------------|-----------------|
| **R** | Realistic | Practical, hands-on work | Engineer, Mechanic, Pilot |
| **I** | Investigative | Research, analysis, problem-solving | Scientist, Researcher, Analyst |
| **A** | Artistic | Creative, expressive work | Artist, Writer, Designer |
| **S** | Social | Helping, teaching, counseling | Teacher, Counselor, Nurse |
| **E** | Enterprising | Leadership, business, sales | Manager, Entrepreneur, Sales |
| **C** | Conventional | Organized, detail-oriented work | Accountant, Administrator, Clerk |

## 📊 API Limits and Constraints

- **Maximum results per request:** 500
- **Rate limit:** 100 requests per 15 minutes per IP
- **Request timeout:** 30 seconds recommended
- **Coordinate range:** Latitude (-90 to 90), Longitude (-180 to 180)
- **Supported RIASEC traits:** R, I, A, S, E, C only

## 🚀 Deployment Information

**Production URL:** `https://your-app-name.onrender.com`
**Health Check:** `https://your-app-name.onrender.com/health`

The server is deployed on Render with:
- Automatic deployments from Git
- Health monitoring
- Scalable infrastructure
- SSL/TLS encryption

---

**Note:** Replace `your-app-name.onrender.com` with your actual Render deployment URL once deployed.
