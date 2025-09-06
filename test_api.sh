#!/bin/bash

# API Testing Script
# This script tests all endpoints of the Course Recommendation API

echo "🧪 Course Recommendation API - Comprehensive Test Suite"
echo "=================================================="

# Configuration
if [ -z "$1" ]; then
  BASE_URL="http://localhost:3000"
  echo "Using default URL: $BASE_URL"
else
  BASE_URL="$1"
  echo "Using provided URL: $BASE_URL"
fi

echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Test counter
TOTAL_TESTS=0
PASSED_TESTS=0

# Function to run test
run_test() {
  local test_name="$1"
  local curl_command="$2"
  local expected_status="$3"
  
  TOTAL_TESTS=$((TOTAL_TESTS + 1))
  echo -e "${BLUE}Test $TOTAL_TESTS: $test_name${NC}"
  
  # Run the curl command and capture status code
  HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" $curl_command)
  
  if [ "$HTTP_STATUS" -eq "$expected_status" ]; then
    echo -e "${GREEN}✅ PASS - Status: $HTTP_STATUS${NC}"
    PASSED_TESTS=$((PASSED_TESTS + 1))
  else
    echo -e "${RED}❌ FAIL - Expected: $expected_status, Got: $HTTP_STATUS${NC}"
  fi
  echo ""
}

# Function to run test with response
run_test_with_response() {
  local test_name="$1"
  local curl_command="$2"
  local expected_status="$3"
  
  TOTAL_TESTS=$((TOTAL_TESTS + 1))
  echo -e "${BLUE}Test $TOTAL_TESTS: $test_name${NC}"
  
  # Run the curl command and capture both response and status
  RESPONSE=$(curl -s -w "HTTPSTATUS:%{http_code}" $curl_command)
  HTTP_BODY=$(echo $RESPONSE | sed -E 's/HTTPSTATUS\:[0-9]{3}$//')
  HTTP_STATUS=$(echo $RESPONSE | tr -d '\n' | sed -E 's/.*HTTPSTATUS:([0-9]{3})$/\1/')
  
  if [ "$HTTP_STATUS" -eq "$expected_status" ]; then
    echo -e "${GREEN}✅ PASS - Status: $HTTP_STATUS${NC}"
    PASSED_TESTS=$((PASSED_TESTS + 1))
    
    # Pretty print JSON response if it's JSON
    if echo "$HTTP_BODY" | jq empty 2>/dev/null; then
      echo "$HTTP_BODY" | jq .
    else
      echo "$HTTP_BODY"
    fi
  else
    echo -e "${RED}❌ FAIL - Expected: $expected_status, Got: $HTTP_STATUS${NC}"
    echo "Response: $HTTP_BODY"
  fi
  echo ""
}

echo -e "${YELLOW}🔍 Starting API Tests...${NC}"
echo ""

# Test 1: Health Check
run_test_with_response "Health Check" \
  "-X GET $BASE_URL/health -H 'Accept: application/json'" \
  200

# Test 2: API Documentation
run_test "API Documentation" \
  "-X GET $BASE_URL/ -H 'Accept: application/json'" \
  200

# Test 3: Get RIASEC Traits
run_test_with_response "Get RIASEC Traits" \
  "-X GET $BASE_URL/api/traits -H 'Accept: application/json'" \
  200

# Test 4: Get Statistics
run_test_with_response "Get Course Statistics" \
  "-X GET $BASE_URL/api/stats -H 'Accept: application/json'" \
  200

# Test 5: Valid Recommendation Request
run_test_with_response "Valid Recommendation Request (I trait, Delhi)" \
  "-X POST $BASE_URL/api/recommendations -H 'Content-Type: application/json' -d '{\"RIASEC_trait\": \"I\", \"latitude\": 28.6139, \"longitude\": 77.2090, \"limit\": 5}'" \
  200

# Test 6: Valid Recommendation Request with Custom Weights
run_test_with_response "Recommendation with Custom Weights" \
  "-X POST $BASE_URL/api/recommendations -H 'Content-Type: application/json' -d '{\"RIASEC_trait\": \"A\", \"latitude\": 19.0760, \"longitude\": 72.8777, \"limit\": 3, \"weights\": {\"distance\": 0.5, \"collegeRating\": 0.3, \"courseRating\": 0.2}}'" \
  200

# Test 7: Test Different RIASEC Traits
for trait in "R" "I" "A" "S" "E" "C"; do
  run_test "Recommendation for trait $trait" \
    "-X POST $BASE_URL/api/recommendations -H 'Content-Type: application/json' -d '{\"RIASEC_trait\": \"$trait\", \"latitude\": 28.6139, \"longitude\": 77.2090, \"limit\": 2}'" \
    200
done

# Test 8: Invalid RIASEC Trait
run_test_with_response "Invalid RIASEC Trait (X)" \
  "-X POST $BASE_URL/api/recommendations -H 'Content-Type: application/json' -d '{\"RIASEC_trait\": \"X\", \"latitude\": 28.6139, \"longitude\": 77.2090}'" \
  400

# Test 9: Missing Required Fields
run_test_with_response "Missing Required Fields" \
  "-X POST $BASE_URL/api/recommendations -H 'Content-Type: application/json' -d '{\"latitude\": 28.6139}'" \
  400

# Test 10: Invalid Latitude
run_test_with_response "Invalid Latitude (> 90)" \
  "-X POST $BASE_URL/api/recommendations -H 'Content-Type: application/json' -d '{\"RIASEC_trait\": \"I\", \"latitude\": 95, \"longitude\": 77.2090}'" \
  400

# Test 11: Invalid Longitude
run_test_with_response "Invalid Longitude (< -180)" \
  "-X POST $BASE_URL/api/recommendations -H 'Content-Type: application/json' -d '{\"RIASEC_trait\": \"I\", \"latitude\": 28.6139, \"longitude\": -185}'" \
  400

# Test 12: Limit Too High
run_test_with_response "Limit Too High (> 500)" \
  "-X POST $BASE_URL/api/recommendations -H 'Content-Type: application/json' -d '{\"RIASEC_trait\": \"I\", \"latitude\": 28.6139, \"longitude\": 77.2090, \"limit\": 600}'" \
  400

# Test 13: Invalid JSON
run_test_with_response "Invalid JSON Format" \
  "-X POST $BASE_URL/api/recommendations -H 'Content-Type: application/json' -d '{\"RIASEC_trait\": \"I\", \"latitude\": 28.6139, \"longitude\": 77.2090'" \
  400

# Test 14: Non-existent Endpoint
run_test "Non-existent Endpoint" \
  "-X GET $BASE_URL/api/nonexistent" \
  404

# Test 15: Wrong HTTP Method
run_test "Wrong HTTP Method (GET on recommendations)" \
  "-X GET $BASE_URL/api/recommendations" \
  404

echo -e "${YELLOW}📊 Test Results Summary${NC}"
echo "========================"
echo -e "Total Tests: ${BLUE}$TOTAL_TESTS${NC}"
echo -e "Passed: ${GREEN}$PASSED_TESTS${NC}"
echo -e "Failed: ${RED}$((TOTAL_TESTS - PASSED_TESTS))${NC}"

if [ $PASSED_TESTS -eq $TOTAL_TESTS ]; then
  echo -e "\n${GREEN}🎉 All tests passed! API is working correctly.${NC}"
  exit 0
else
  echo -e "\n${RED}❌ Some tests failed. Please check the API.${NC}"
  exit 1
fi
