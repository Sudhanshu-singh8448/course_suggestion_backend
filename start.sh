#!/bin/bash

# Quick Start Script for Course Recommendation API
echo "🚀 Course Recommendation API - Quick Start"
echo "=========================================="

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if .env file exists
if [ ! -f .env ]; then
  echo -e "${YELLOW}⚠️  .env file not found. Please create it with your database credentials.${NC}"
  echo -e "${BLUE}📝 Example .env file:${NC}"
  echo ""
  cat .env.example
  echo ""
  echo -e "${YELLOW}Please create .env file and run this script again.${NC}"
  exit 1
fi

echo -e "${GREEN}✅ .env file found${NC}"

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
  echo -e "${BLUE}📦 Installing dependencies...${NC}"
  npm install
  if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Failed to install dependencies${NC}"
    exit 1
  fi
  echo -e "${GREEN}✅ Dependencies installed${NC}"
else
  echo -e "${GREEN}✅ Dependencies already installed${NC}"
fi

# Test database connection
echo -e "${BLUE}🔍 Testing database connection...${NC}"
node -e "
require('dotenv').config();
const db = require('./src/database');
db.testConnection().then(result => {
  if (result) {
    console.log('✅ Database connection successful');
    process.exit(0);
  } else {
    console.log('❌ Database connection failed');
    process.exit(1);
  }
}).catch(err => {
  console.error('❌ Database error:', err.message);
  process.exit(1);
});
"

if [ $? -ne 0 ]; then
  echo -e "${RED}❌ Database connection failed. Please check your .env file.${NC}"
  exit 1
fi

# Check if migration is needed
echo -e "${BLUE}🔍 Checking if migration is needed...${NC}"
COURSE_COUNT=$(node -e "
require('dotenv').config();
const db = require('./src/database');
db.query('SELECT COUNT(*) as count FROM courses').then(result => {
  console.log(result.rows[0].count);
  process.exit(0);
}).catch(err => {
  console.log('0');
  process.exit(0);
});
" 2>/dev/null)

if [ "$COURSE_COUNT" -eq "0" ] || [ -z "$COURSE_COUNT" ]; then
  echo -e "${YELLOW}⚠️  No courses found in database. Running migration...${NC}"
  npm run migrate
  if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Migration failed${NC}"
    exit 1
  fi
  echo -e "${GREEN}✅ Migration completed successfully${NC}"
else
  echo -e "${GREEN}✅ Database already has $COURSE_COUNT courses${NC}"
fi

echo ""
echo -e "${GREEN}🎉 Setup completed successfully!${NC}"
echo ""
echo -e "${BLUE}🚀 Starting the server...${NC}"
echo ""

# Start the server
npm start
