import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import authRoutes from './routes/auth.routes.js';
import documentRoutes from './routes/document.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import flashcardRoutes from './routes/flashcard.routes.js';
import quizAttemptRoutes from './routes/quizAttempt.routes.js';
import { notFound, errorHandler } from './middleware/error.middleware.js';
import progressRoutes from './routes/progress.routes.js';
import profileRoutes from './routes/profile.routes.js';

const app = express();

// Allow the configured client URL, plus any localhost port in development
const isAllowedOrigin = (origin) =>
  !origin ||
  origin === env.clientUrl ||
  (env.nodeEnv === 'development' && /^http:\/\/localhost:\d+$/.test(origin));

app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) =>
      isAllowedOrigin(origin) ? callback(null, true) : callback(new Error('Not allowed by CORS')),
  })
);
app.use(express.json({ limit: '10kb' }));

app.get('/api/health', (_req, res) => res.json({ success: true, status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/flashcards', flashcardRoutes);
app.use('/api/quiz-attempts', quizAttemptRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/profile', profileRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;