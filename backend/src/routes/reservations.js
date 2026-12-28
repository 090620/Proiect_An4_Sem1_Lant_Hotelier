import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import {
  reservationFilterSchema,
  reservationSchema,
  reservationStatusSchema,
} from '../validation/reservation.js';
import { idSchema } from '../validation/common.js';
import * as reservationService from '../services/reservationService.js';

const router = Router();

// Toate rutele cer autentificare. Utilizatorul vede doar rezervarile lui, administratorul pe toate.
router.use(requireAuth);

router.get('/', async (req, res) => {
  const filter = reservationFilterSchema.parse(req.query);
  const reservations = await reservationService.listReservations(req.user, filter);
  res.json({ reservations });
});

router.get('/:id', async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const reservation = await reservationService.getReservation(req.user, id);
  res.json({ reservation });
});

router.post('/', async (req, res) => {
  const data = reservationSchema.parse(req.body);
  const reservation = await reservationService.createReservation(req.user, data);
  res.status(201).json({ reservation });
});

router.patch('/:id/status', requireRole('ADMIN'), async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const { status } = reservationStatusSchema.parse(req.body);
  const reservation = await reservationService.setStatus(id, status);
  res.json({ reservation });
});

router.delete('/:id', async (req, res) => {
  const id = idSchema.parse(req.params.id);
  await reservationService.deleteReservation(req.user, id);
  res.status(204).end();
});

export default router;
