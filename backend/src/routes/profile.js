import { Router } from 'express';
import multer from 'multer';
import { requireAuth } from '../middleware/auth.js';
import { passwordChangeSchema, profileSchema } from '../validation/profile.js';
import * as profileService from '../services/profileService.js';

const router = Router();

export const MAX_PICTURE_BYTES = 2 * 1024 * 1024;

// Poza se tine in memorie (max 2 MB), se verifica si abia apoi se salveaza pe disc.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_PICTURE_BYTES, files: 1 },
});

router.use(requireAuth);

router.get('/', (req, res) => {
  res.json({ user: req.user });
});

router.put('/', async (req, res) => {
  const data = profileSchema.parse(req.body);
  const user = await profileService.updateProfile(req.user, data);
  res.json({ user });
});

router.put('/password', async (req, res) => {
  const data = passwordChangeSchema.parse(req.body);
  await profileService.changePassword(req.user, data);
  res.status(204).end();
});

router.post('/picture', upload.single('picture'), async (req, res) => {
  const user = await profileService.setProfilePicture(req.user, req.file);
  res.json({ user });
});

router.delete('/picture', async (req, res) => {
  const user = await profileService.removeProfilePicture(req.user);
  res.json({ user });
});

export default router;
