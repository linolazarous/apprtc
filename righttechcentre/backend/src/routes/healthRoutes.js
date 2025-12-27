// =================================================================
//                    Health Check Routes
// =================================================================
import express from 'express';
import { checkDBHealth } from '../db.js';

const router = express.Router();

// Simple health check
router.get('/', async (req, res) => {
  try {
    const dbHealth = await checkDBHealth();
    
    const healthStatus = {
      status: dbHealth.status === 'healthy' ? 'healthy' : 'degraded',
      timestamp: new Date().toISOString(),
      service: 'Right Tech Centre API',
      version: '2.0.2',
      environment: process.env.NODE_ENV || 'development',
      uptime: process.uptime(),
      database: dbHealth.status,
    };

    const statusCode = dbHealth.status === 'healthy' ? 200 : 503;
    res.status(statusCode).json(healthStatus);
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: error.message,
    });
  }
});

export default router;
