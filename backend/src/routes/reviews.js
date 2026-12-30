import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import {
  reviewCreateSchema,
  reviewUpdateSchema,
  reviewFilterSchema,
} from '../validation/review.js';
import { idSchema } from '../validation/common.js';
import * as reviewService from '../services/reviewService.js';

const router = Router();

// Orice utilizator autentificat citeste si scrie recenzii; regulile de proprietate
// (doar autorul modifica, autorul si ADMIN sterg) sunt in service.
router.use(requireAuth);

router.get('/', async (req, res) => {
  const filter = reviewFilterSchema.parse(req.query);
  const result = await reviewService.listReviews(filter);
  res.json(result);
});

router.get('/:id', async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const review = await reviewService.getReview(id);
  res.json({ review });
});

router.post('/', async (req, res) => {
  const data = reviewCreateSchema.parse(req.body);
  const review = await reviewService.createReview(req.user, data);
  res.status(201).json({ review });
});

router.put('/:id', async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const data = reviewUpdateSchema.parse(req.body);
  const review = await reviewService.updateReview(req.user, id, data);
  res.json({ review });
});

router.delete('/:id', async (req, res) => {
  const id = idSchema.parse(req.params.id);
  await reviewService.deleteReview(req.user, id);
  res.status(204).end();
});

export default router;
