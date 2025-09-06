#!/bin/bash

# Course Recommendation API Test Suite
# This script demonstrates all the API endpoints and features

BASE_URL="http://localhost:3000"

echo "🧪 Testing Course Recommendation API"
echo "===================================="

# Test 1: Health Check
echo -e "\n1. 🏥 Health Check"
echo "-------------------"
curl -s "$BASE_URL/health" | jq '.'

# Test 2: API Documentation
echo -e "\n2. 📚 API Documentation"
echo "------------------------"
curl -s "$BASE_URL/" | jq '.endpoints'

# Test 3: Available RIASEC Traits
echo -e "\n3. 🎯 Available RIASEC Traits"
echo "------------------------------"
curl -s "$BASE_URL/api/traits" | jq '.data'

# Test 4: Course Statistics
echo -e "\n4. 📊 Course Statistics"
echo "-----------------------"
curl -s "$BASE_URL/api/stats" | jq '.data'

# Test 5: Recommendations for Investigative (I) near Delhi
echo -e "\n5. 🔬 Investigative Courses near Delhi (Top 3)"
echo "-----------------------------------------------"
curl -s -X POST "$BASE_URL/api/recommendations" \
  -H "Content-Type: application/json" \
  -d '{
    "RIASEC_trait": "I",
    "latitude": 28.6139,
    "longitude": 77.2090,
    "limit": 3
  }' | jq '.data[] | {
    college: .College_Name,
    course: .Course_Name,
    degree: .Degree_Level,
    score: .score,
    distance: .distance
  }'

# Test 6: Recommendations for Artistic (A) near Mumbai
echo -e "\n6. 🎨 Artistic Courses near Mumbai (Top 3)"
echo "-------------------------------------------"
curl -s -X POST "$BASE_URL/api/recommendations" \
  -H "Content-Type: application/json" \
  -d '{
    "RIASEC_trait": "A",
    "latitude": 19.0760,
    "longitude": 72.8777,
    "limit": 3
  }' | jq '.data[] | {
    college: .College_Name,
    course: .Course_Name,
    professions: .Potential_Professions,
    score: .score
  }'

# Test 7: Recommendations with Custom Weights
echo -e "\n7. ⚖️  Custom Weighted Recommendations (Distance Heavy)"
echo "-------------------------------------------------------"
curl -s -X POST "$BASE_URL/api/recommendations" \
  -H "Content-Type: application/json" \
  -d '{
    "RIASEC_trait": "R",
    "latitude": 28.6139,
    "longitude": 77.2090,
    "limit": 2,
    "weights": {
      "distance": 0.6,
      "collegeRating": 0.2,
      "courseRating": 0.2
    }
  }' | jq '.data[] | {
    college: .College_Name,
    course: .Course_Name,
    distance: .distance,
    score: .score
  }'

# Test 8: Error Handling - Invalid RIASEC Trait
echo -e "\n8. ❌ Error Handling - Invalid RIASEC Trait"
echo "--------------------------------------------"
curl -s -X POST "$BASE_URL/api/recommendations" \
  -H "Content-Type: application/json" \
  -d '{
    "RIASEC_trait": "X",
    "latitude": 28.6139,
    "longitude": 77.2090
  }' | jq '{success: .success, message: .message, errors: .errors}'

# Test 9: Error Handling - Invalid Coordinates
echo -e "\n9. ❌ Error Handling - Invalid Coordinates"
echo "-------------------------------------------"
curl -s -X POST "$BASE_URL/api/recommendations" \
  -H "Content-Type: application/json" \
  -d '{
    "RIASEC_trait": "I",
    "latitude": 999,
    "longitude": 77.2090
  }' | jq '{success: .success, message: .message, errors: .errors}'

# Test 10: Social (S) Courses with Location Comparison
echo -e "\n10. 👥 Social Courses - Location Comparison"
echo "-------------------------------------------"
echo "Near Delhi:"
curl -s -X POST "$BASE_URL/api/recommendations" \
  -H "Content-Type: application/json" \
  -d '{
    "RIASEC_trait": "S",
    "latitude": 28.6139,
    "longitude": 77.2090,
    "limit": 2
  }' | jq '.data[] | "\(.College_Name) - \(.Course_Name) (Score: \(.score))"'

echo -e "\nNear Bangalore:"
curl -s -X POST "$BASE_URL/api/recommendations" \
  -H "Content-Type: application/json" \
  -d '{
    "RIASEC_trait": "S",
    "latitude": 12.9716,
    "longitude": 77.5946,
    "limit": 2
  }' | jq '.data[] | "\(.College_Name) - \(.Course_Name) (Score: \(.score))"'

echo -e "\n✅ Test Suite Completed!"
echo "========================"
echo "🚀 Server is running at: $BASE_URL"
echo "📖 API Documentation: $BASE_URL/"
echo "🏥 Health Check: $BASE_URL/health"
