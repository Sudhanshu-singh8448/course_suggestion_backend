#!/bin/bash

# Production Deployment Script for Course Recommendation API
# This script helps deploy the API to a production environment

set -e  # Exit on any error

echo "🚀 Course Recommendation API - Production Deployment"
echo "===================================================="

# Check if required environment variables are set
check_env_vars() {
    echo "🔍 Checking environment variables..."
    
    if [ -z "$DATABASE_URL" ]; then
        echo "❌ DATABASE_URL environment variable is not set"
        echo "Please set your PostgreSQL connection string:"
        echo "export DATABASE_URL='postgresql://user:password@host:port/database'"
        exit 1
    fi
    
    if [ -z "$PORT" ]; then
        echo "⚠️  PORT not set, defaulting to 3000"
        export PORT=3000
    fi
    
    if [ -z "$NODE_ENV" ]; then
        echo "⚠️  NODE_ENV not set, setting to production"
        export NODE_ENV=production
    fi
    
    echo "✅ Environment variables checked"
}

# Install dependencies
install_dependencies() {
    echo "📦 Installing dependencies..."
    npm ci --only=production
    echo "✅ Dependencies installed"
}

# Run database migration
run_migration() {
    echo "🗄️  Running database migration..."
    npm run migrate
    echo "✅ Database migration completed"
}

# Build and optimize (if needed)
build_app() {
    echo "🔨 Building application..."
    # Add any build steps here if needed
    echo "✅ Application built"
}

# Setup PM2 process manager (optional)
setup_pm2() {
    if command -v pm2 &> /dev/null; then
        echo "🔄 Setting up PM2 process manager..."
        
        # Create PM2 ecosystem file
        cat > ecosystem.config.js << EOF
module.exports = {
  apps: [{
    name: 'course-recommendation-api',
    script: 'index.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: ${PORT:-3000}
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true,
    max_memory_restart: '1G',
    autorestart: true,
    watch: false
  }]
};
EOF
        
        # Create logs directory
        mkdir -p logs
        
        # Start the application with PM2
        pm2 start ecosystem.config.js
        pm2 save
        pm2 startup
        
        echo "✅ PM2 setup completed"
    else
        echo "⚠️  PM2 not found, skipping PM2 setup"
    fi
}

# Setup systemd service (Linux only)
setup_systemd() {
    if [[ "$OSTYPE" == "linux-gnu"* ]] && command -v systemctl &> /dev/null; then
        echo "🔧 Setting up systemd service..."
        
        # Create systemd service file
        sudo tee /etc/systemd/system/course-api.service > /dev/null << EOF
[Unit]
Description=Course Recommendation API
After=network.target

[Service]
Type=simple
User=$USER
WorkingDirectory=$(pwd)
Environment=NODE_ENV=production
Environment=PORT=${PORT:-3000}
Environment=DATABASE_URL=$DATABASE_URL
ExecStart=/usr/bin/node index.js
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
EOF
        
        # Enable and start the service
        sudo systemctl daemon-reload
        sudo systemctl enable course-api
        sudo systemctl start course-api
        
        echo "✅ Systemd service setup completed"
    else
        echo "⚠️  Systemd not available, skipping service setup"
    fi
}

# Setup nginx reverse proxy (optional)
setup_nginx() {
    if command -v nginx &> /dev/null; then
        echo "🌐 Setting up Nginx reverse proxy..."
        
        # Create nginx configuration
        sudo tee /etc/nginx/sites-available/course-api << EOF
server {
    listen 80;
    server_name your-domain.com;  # Replace with your domain
    
    location / {
        proxy_pass http://localhost:${PORT:-3000};
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
    }
}
EOF
        
        # Enable the site
        sudo ln -sf /etc/nginx/sites-available/course-api /etc/nginx/sites-enabled/
        sudo nginx -t
        sudo systemctl reload nginx
        
        echo "✅ Nginx setup completed"
        echo "📝 Don't forget to update the server_name in /etc/nginx/sites-available/course-api"
    else
        echo "⚠️  Nginx not found, skipping nginx setup"
    fi
}

# Setup SSL with Let's Encrypt (optional)
setup_ssl() {
    if command -v certbot &> /dev/null; then
        echo "🔒 Setting up SSL with Let's Encrypt..."
        echo "Run this command after updating your domain:"
        echo "sudo certbot --nginx -d your-domain.com"
    else
        echo "⚠️  Certbot not found, skipping SSL setup"
    fi
}

# Main deployment function
deploy() {
    echo "Starting deployment process..."
    
    check_env_vars
    install_dependencies
    run_migration
    build_app
    
    # Choose process manager
    echo "🤔 Choose a process manager:"
    echo "1) PM2 (recommended for development/small production)"
    echo "2) Systemd (recommended for Linux production)"
    echo "3) Manual start (for testing)"
    echo "4) Skip process manager setup"
    
    read -p "Enter your choice (1-4): " choice
    
    case $choice in
        1)
            setup_pm2
            ;;
        2)
            setup_systemd
            ;;
        3)
            echo "🚀 Starting application manually..."
            NODE_ENV=production npm start
            ;;
        4)
            echo "⏭️  Skipping process manager setup"
            ;;
        *)
            echo "❌ Invalid choice"
            exit 1
            ;;
    esac
    
    # Optional nginx setup
    read -p "Setup Nginx reverse proxy? (y/N): " setup_nginx_choice
    if [[ $setup_nginx_choice =~ ^[Yy]$ ]]; then
        setup_nginx
        setup_ssl
    fi
    
    echo ""
    echo "🎉 Deployment completed successfully!"
    echo "=================================="
    echo "🌐 API URL: http://localhost:${PORT:-3000}"
    echo "🏥 Health Check: http://localhost:${PORT:-3000}/health"
    echo "📚 Documentation: http://localhost:${PORT:-3000}/"
    echo ""
    echo "📋 Next Steps:"
    echo "1. Test the API endpoints"
    echo "2. Configure your domain (if using nginx)"
    echo "3. Set up SSL certificate"
    echo "4. Configure monitoring and logging"
    echo "5. Set up backups for your database"
}

# Rollback function
rollback() {
    echo "🔄 Rolling back deployment..."
    
    if command -v pm2 &> /dev/null; then
        pm2 stop course-recommendation-api || true
        pm2 delete course-recommendation-api || true
    fi
    
    if [[ "$OSTYPE" == "linux-gnu"* ]] && systemctl is-active course-api &> /dev/null; then
        sudo systemctl stop course-api
        sudo systemctl disable course-api
    fi
    
    echo "✅ Rollback completed"
}

# Health check function
health_check() {
    echo "🏥 Performing health check..."
    
    sleep 5  # Wait for server to start
    
    if curl -f -s "http://localhost:${PORT:-3000}/health" > /dev/null; then
        echo "✅ Health check passed"
        return 0
    else
        echo "❌ Health check failed"
        return 1
    fi
}

# Main script logic
case "${1:-deploy}" in
    deploy)
        deploy
        ;;
    rollback)
        rollback
        ;;
    health)
        health_check
        ;;
    *)
        echo "Usage: $0 {deploy|rollback|health}"
        echo ""
        echo "Commands:"
        echo "  deploy   - Deploy the application"
        echo "  rollback - Rollback the deployment"
        echo "  health   - Check application health"
        exit 1
        ;;
esac
