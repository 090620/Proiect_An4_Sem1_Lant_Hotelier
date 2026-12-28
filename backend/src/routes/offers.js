import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { offerSchema, offerFilterSchema } from '../validation/offer.js';
import { idSchema } from '../validation/common.js';
import * as offerService from '../services/offerService.js';

const router = Router();

// Toate rutele cer autentificare; scrierea cere in plus rolul ADMIN.
router.use(requireAuth);

router.get('/', async (req, res) => {
  const filter = offerFilterSchema.parse(req.query);
  const offers = await offerService.listOffers(filter);
  res.json({ offers });
});

router.get('/:id', async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const offer = await offerService.getOffer(id);
  res.json({ offer });
});

router.post('/', requireRole('ADMIN'), async (req, res) => {
  const data = offerSchema.parse(req.body);
  const offer = await offerService.createOffer(data);
  res.status(201).json({ offer });
});

router.put('/:id', requireRole('ADMIN'), async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const data = offerSchema.parse(req.body);
  const offer = await offerService.updateOffer(id, data);
  res.json({ offer });
});

router.delete('/:id', requireRole('ADMIN'), async (req, res) => {
  const id = idSchema.parse(req.params.id);
  await offerService.deleteOffer(id);
  res.status(204).end();
});

export default router;
