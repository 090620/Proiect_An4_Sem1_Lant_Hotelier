import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { eventSchema, eventFilterSchema } from '../validation/event.js';
import { idSchema } from '../validation/common.js';
import * as eventService from '../services/eventService.js';

const router = Router();

// Toate rutele cer autentificare; scrierea cere in plus rolul ADMIN.
router.use(requireAuth);

router.get('/', async (req, res) => {
  const filter = eventFilterSchema.parse(req.query);
  const events = await eventService.listEvents(filter);
  res.json({ events });
});

router.get('/:id', async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const event = await eventService.getEvent(id);
  res.json({ event });
});

router.post('/', requireRole('ADMIN'), async (req, res) => {
  const data = eventSchema.parse(req.body);
  const event = await eventService.createEvent(data);
  res.status(201).json({ event });
});

router.put('/:id', requireRole('ADMIN'), async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const data = eventSchema.parse(req.body);
  const event = await eventService.updateEvent(id, data);
  res.json({ event });
});

router.delete('/:id', requireRole('ADMIN'), async (req, res) => {
  const id = idSchema.parse(req.params.id);
  await eventService.deleteEvent(id);
  res.status(204).end();
});

export default router;
