import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import { sessionMiddleware } from './session.js';
import healthRouter from './routes/health.js';
import authRouter from './routes/auth.js';
import chainsRouter from './routes/chains.js';
import hotelsRouter from './routes/hotels.js';
import roomsRouter from './routes/rooms.js';
import servicesRouter from './routes/services.js';
import offersRouter from './routes/offers.js';
import reservationsRouter from './routes/reservations.js';
import eventsRouter from './routes/events.js';
import galleryRouter from './routes/gallery.js';
import reviewsRouter from './routes/reviews.js';
import profileRouter from './routes/profile.js';
import { UPLOADS_DIR } from './utils/uploads.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(cors({ origin: config.frontendOrigin, credentials: true }));
app.use(express.json());
app.use(sessionMiddleware);

app.use('/api/health', healthRouter);
app.use('/api/auth', authRouter);
app.use('/api/chains', chainsRouter);
app.use('/api/hotels', hotelsRouter);
app.use('/api/rooms', roomsRouter);
app.use('/api/services', servicesRouter);
app.use('/api/offers', offersRouter);
app.use('/api/reservations', reservationsRouter);
app.use('/api/events', eventsRouter);
app.use('/api/gallery', galleryRouter);
app.use('/api/reviews', reviewsRouter);
app.use('/api/profile', profileRouter);

// Pozele de profil sunt publice, dar se servesc doar ca fisiere statice (fara listare de folder).
app.use(
  '/api/uploads',
  express.static(UPLOADS_DIR, {
    index: false,
    dotfiles: 'ignore',
    setHeaders: (res) => res.set('X-Content-Type-Options', 'nosniff'),
  }),
);

app.use(notFound);
app.use(errorHandler);

export default app;
