import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { authRouter } from './routes/auth.js';
import { departmentsRouter, usersRouter } from './routes/users.js';
import { coursesRouter } from './routes/courses.js';
import { materialsRouter } from './routes/materials.js';
import { questionsRouter } from './routes/questions.js';
import { reviewsRouter } from './routes/reviews.js';
import { patternsRouter } from './routes/patterns.js';
import { papersRouter } from './routes/papers.js';
import { kaiRouter } from './routes/kai.js';
import { dashboardRouter } from './routes/dashboard.js';

export const app = express();

app.use(helmet());
app.use(
  cors({
    origin: env.CORS_ORIGIN,
    credentials: true
  })
);
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'bloomiq-api' });
});

app.use('/api/auth', authRouter);
app.use('/api/users', usersRouter);
app.use('/api/departments', departmentsRouter);
app.use('/api/courses', coursesRouter);
app.use('/api/materials', materialsRouter);
app.use('/api/questions', questionsRouter);
app.use('/api/reviews', reviewsRouter);
app.use('/api/patterns', patternsRouter);
app.use('/api/papers', papersRouter);
app.use('/api/kai', kaiRouter);
app.use('/api/dashboard', dashboardRouter);

app.use(errorHandler);
