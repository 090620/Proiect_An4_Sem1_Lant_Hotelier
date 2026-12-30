import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { galleryImageSchema, galleryFilterSchema } from '../validation/gallery.js';
import { idSchema } from '../validation/common.js';
import * as galleryService from '../services/galleryService.js';

const router = Router();

// Toate rutele cer autentificare; scrierea cere in plus rolul ADMIN.
router.use(requireAuth);

router.get('/', async (req, res) => {
  const filter = galleryFilterSchema.parse(req.query);
  const images = await galleryService.listImages(filter);
  res.json({ images });
});

router.get('/:id', async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const image = await galleryService.getImage(id);
  res.json({ image });
});

router.post('/', requireRole('ADMIN'), async (req, res) => {
  const data = galleryImageSchema.parse(req.body);
  const image = await galleryService.createImage(data);
  res.status(201).json({ image });
});

router.put('/:id', requireRole('ADMIN'), async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const data = galleryImageSchema.parse(req.body);
  const image = await galleryService.updateImage(id, data);
  res.json({ image });
});

router.delete('/:id', requireRole('ADMIN'), async (req, res) => {
  const id = idSchema.parse(req.params.id);
  await galleryService.deleteImage(id);
  res.status(204).end();
});

export default router;
