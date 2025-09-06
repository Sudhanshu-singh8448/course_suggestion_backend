const cron = require('node-cron');
const db = require('./database');

/**
 * Keep-alive job to prevent database from sleeping
 * Runs every 12 minutes by default
 */
class KeepAliveService {
  constructor(intervalMinutes = 12) {
    this.intervalMinutes = intervalMinutes;
    this.isRunning = false;
    this.job = null;
  }

  /**
   * Start the keep-alive job
   */
  start() {
    if (this.isRunning) {
      console.log('Keep-alive service is already running');
      return;
    }

    // Create cron pattern for specified interval
    const cronPattern = `*/${this.intervalMinutes} * * * *`;
    
    this.job = cron.schedule(cronPattern, async () => {
      await this.performKeepAlive();
    }, {
      scheduled: false,
      timezone: 'UTC'
    });

    this.job.start();
    this.isRunning = true;
    
    console.log(`✅ Keep-alive service started (every ${this.intervalMinutes} minutes)`);
    
    // Perform initial keep-alive
    this.performKeepAlive();
  }

  /**
   * Stop the keep-alive job
   */
  stop() {
    if (this.job) {
      this.job.stop();
      this.job = null;
    }
    this.isRunning = false;
    console.log('❌ Keep-alive service stopped');
  }

  /**
   * Perform keep-alive query
   */
  async performKeepAlive() {
    try {
      const start = Date.now();
      await db.query('SELECT 1 as keep_alive');
      const duration = Date.now() - start;
      
      console.log(`💓 Keep-alive ping successful (${duration}ms) - ${new Date().toISOString()}`);
    } catch (error) {
      console.error('❌ Keep-alive ping failed:', error.message);
    }
  }

  /**
   * Get service status
   */
  getStatus() {
    return {
      isRunning: this.isRunning,
      intervalMinutes: this.intervalMinutes,
      nextRun: this.job ? new Date(Date.now() + this.intervalMinutes * 60 * 1000).toISOString() : null
    };
  }
}

// Create singleton instance
const keepAliveService = new KeepAliveService(
  parseInt(process.env.KEEP_ALIVE_INTERVAL) || 12
);

module.exports = keepAliveService;
