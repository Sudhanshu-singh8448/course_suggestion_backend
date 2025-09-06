# 🚀 Deployment Guide

This guide will walk you through deploying the Course Recommendation API to various cloud platforms.

## 📋 Prerequisites

- Node.js 14+ installed locally
- Git repository with your code
- PostgreSQL database (we recommend Neon, Railway, or Supabase for free options)

## 🌐 Platform-Specific Deployment

### 🔵 Deploy to Render (Recommended)

Render is recommended for its simplicity and free tier.

#### Step 1: Prepare Your Repository
1. Push your code to GitHub
2. Ensure all files are committed including:
   - `package.json`
   - `index.js`
   - `src/` directory
   - `scripts/migrate.js`
   - `course.csv`

#### Step 2: Create PostgreSQL Database
1. Go to [Neon](https://neon.tech/) (free PostgreSQL)
2. Create a new project
3. Copy the connection string (looks like: `postgresql://username:password@ep-xxx.us-east-1.aws.neon.tech/neondb`)

#### Step 3: Deploy to Render
1. Go to [Render Dashboard](https://dashboard.render.com/)
2. Click "New" → "Web Service"
3. Connect your GitHub repository
4. Configure settings:
   ```
   Name: course-recommendation-api
   Environment: Node
   Region: Oregon (US West) or closest to you
   Branch: main
   Build Command: npm install
   Start Command: npm start
   ```

#### Step 4: Set Environment Variables
In Render dashboard, add these environment variables:
```
NODE_ENV=production
PORT=3000
DATABASE_URL=your_neon_postgresql_connection_string
```

#### Step 5: Deploy
- Click "Create Web Service"
- Wait for deployment (usually 2-3 minutes)
- Your API will be available at: `https://your-service-name.onrender.com`

#### Step 6: Run Migration
After first deployment, go to Render dashboard → Shell and run:
```bash
npm run migrate
```

### 🟣 Deploy to Heroku

#### Step 1: Install Heroku CLI
```bash
# macOS
brew tap heroku/brew && brew install heroku

# Or download from https://devcenter.heroku.com/articles/heroku-cli
```

#### Step 2: Login and Create App
```bash
heroku login
heroku create your-app-name
```

#### Step 3: Add PostgreSQL
```bash
# Add free PostgreSQL addon
heroku addons:create heroku-postgresql:mini
```

#### Step 4: Set Environment Variables
```bash
heroku config:set NODE_ENV=production
# DATABASE_URL is automatically set by Heroku PostgreSQL addon
```

#### Step 5: Deploy
```bash
git push heroku main
```

#### Step 6: Run Migration
```bash
heroku run npm run migrate
```

### 🟠 Deploy to Railway

#### Step 1: Go to Railway
1. Visit [Railway](https://railway.app/)
2. Sign up with GitHub

#### Step 2: Create New Project
1. Click "New Project"
2. Select "Deploy from GitHub repo"
3. Choose your repository

#### Step 3: Add PostgreSQL
1. Click "New" → "Database" → "Add PostgreSQL"
2. Railway will provide connection details

#### Step 4: Configure Environment Variables
In Railway dashboard:
```
NODE_ENV=production
DATABASE_URL=postgresql://postgres:password@host:5432/railway
```

#### Step 5: Deploy
Railway automatically deploys on code push.

## 🗄️ Database Setup Options

### Option 1: Neon (Recommended - Free)
1. Go to [Neon](https://neon.tech/)
2. Create account and new project
3. Copy connection string
4. Free tier includes: 10GB storage, 100 hour compute time

### Option 2: Supabase (Free)
1. Go to [Supabase](https://supabase.com/)
2. Create new project
3. Get connection details from Settings → Database
4. Free tier includes: 500MB database, 50MB file storage

### Option 3: Railway PostgreSQL (Free with limits)
1. In Railway project, add PostgreSQL service
2. Connection details provided automatically

## 🔧 Post-Deployment Setup

### 1. Verify Deployment
Test your deployed API:
```bash
# Replace with your actual URL
curl https://your-app-name.onrender.com/health
```

Expected response:
```json
{
  "success": true,
  "message": "Server is healthy",
  "database": "connected"
}
```

### 2. Run Database Migration
Ensure your course data is loaded:
```bash
# For Render: Use shell in dashboard
npm run migrate

# For Heroku:
heroku run npm run migrate

# For Railway: Use shell in dashboard
npm run migrate
```

### 3. Test API Endpoints
```bash
# Test recommendations endpoint
curl -X POST https://your-app-name.onrender.com/api/recommendations \
  -H "Content-Type: application/json" \
  -d '{"RIASEC_trait": "I", "latitude": 28.6139, "longitude": 77.2090, "limit": 5}'

# Test stats endpoint
curl https://your-app-name.onrender.com/api/stats
```

## 📱 Update Flutter App

Once deployed, update your Flutter app's base URL:

```dart
class CourseRecommendationService {
  // Replace with your deployed URL
  static const String baseUrl = 'https://your-app-name.onrender.com';
  
  // ... rest of your code
}
```

## 🔍 Monitoring and Maintenance

### Health Monitoring
Your API includes a health endpoint at `/health` that checks:
- Server status
- Database connectivity
- Keep-alive service status

### Logs
- **Render**: View logs in dashboard → Logs tab
- **Heroku**: `heroku logs --tail`
- **Railway**: View logs in dashboard

### Database Keep-Alive
The API includes automatic keep-alive functionality to prevent database hibernation on free tiers.

## ⚡ Performance Optimization

### For Production Use:
1. **Upgrade to paid tier** for better performance
2. **Add Redis caching** for frequently requested data
3. **Implement CDN** for static assets
4. **Add monitoring** with services like DataDog or New Relic

### Environment-Specific Configurations:
```bash
# Development
NODE_ENV=development
PORT=3000

# Production
NODE_ENV=production
PORT=3000
DATABASE_URL=postgresql://...
```

## 🔐 Security Considerations

The API includes built-in security features:
- ✅ Helmet.js for security headers
- ✅ CORS configuration
- ✅ Rate limiting (100 requests per 15 minutes)
- ✅ Input validation with Joi
- ✅ SQL injection prevention with parameterized queries

## 🆘 Troubleshooting

### Common Issues:

1. **"Application Error" on deployment**
   - Check environment variables are set correctly
   - Verify DATABASE_URL is valid
   - Check build logs for errors

2. **Database connection fails**
   - Verify DATABASE_URL format
   - Check database server is running
   - Ensure IP whitelist includes your deployment platform

3. **Migration fails**
   - Ensure `course.csv` is in repository
   - Check database permissions
   - Verify table doesn't already exist

4. **API returns 500 errors**
   - Check application logs
   - Verify all environment variables
   - Test database connection

### Debug Commands:
```bash
# Test database connection
npm run migrate

# Check environment variables (locally)
node -e "require('dotenv').config(); console.log(process.env.DATABASE_URL ? 'DB URL set' : 'DB URL missing')"
```

## 📞 Support

If you encounter issues:
1. Check the logs in your deployment platform
2. Verify all environment variables are set
3. Test API endpoints with curl
4. Ensure database migration completed successfully

Your API should now be live and ready for your Flutter application! 🎉
