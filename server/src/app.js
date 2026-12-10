import cors from 'cors';
import express from 'express';
import authRoutes from './routes/authRoutes.js';
import skillRoutes from './routes/skillRoutes.js';
import portalRoutes from './routes/portalRoutes.js';
import { isDatabaseConnected } from './config/database.js';

const app = express();
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((url) => url.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const cleanOrigin = origin.replace(/\/+$/, '');
      if (
        allowedOrigins.includes('*') ||
        allowedOrigins.includes(cleanOrigin) ||
        (cleanOrigin.startsWith('https://') && cleanOrigin.endsWith('.vercel.app'))
      ) {
        return callback(null, true);
      }
      console.warn(`⚠️ CORS blocked origin: ${origin} (Allowed: ${allowedOrigins.join(', ')})`);
      return callback(new Error('Not allowed by CORS'));
    }
  })
);
app.use(express.json());

// Root welcome endpoint
app.get('/', (_req, res) => {
  res.status(200).json({
    status: 'online',
    database: isDatabaseConnected() ? 'connected' : 'disconnected',
    message: 'SkillSync Academia-Industry Collaboration API is running',
    endpoints: {
      health: '/api/health',
      taxonomy: '/api/skills/taxonomy',
      benchmarks: '/api/skills/benchmarks',
      opportunities: '/api/skills/opportunities',
      portalStats: '/api/portal/stats'
    }
  });
});

// Base health check
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    database: isDatabaseConnected() ? 'connected' : 'disconnected',
    message: 'API is healthy'
  });
});

// Auth & user routes
app.use('/api/auth', authRoutes);

// Skill-mapping, taxonomy, and benchmark routes
app.use('/api/skills', skillRoutes);

// Multi-stakeholder applications, TPO, and recruiter portal routes
app.use('/api/portal', portalRoutes);

app.use((_req, res) => res.status(404).json({ message: 'Route not found' }));

export default app;
