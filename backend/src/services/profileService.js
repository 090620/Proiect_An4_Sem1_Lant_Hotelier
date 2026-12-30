import bcrypt from 'bcryptjs';
import { prisma } from '../db.js';
import { AppError } from '../errors.js';
import { publicUserFields } from './authService.js';
import { detectImageType } from '../utils/imageType.js';
import { deleteProfilePicture, saveProfilePicture } from '../utils/uploads.js';

const BCRYPT_ROUNDS = 10;

export function updateProfile(user, { fullName }) {
  return prisma.user.update({
    where: { id: user.id },
    data: { fullName },
    select: publicUserFields,
  });
}

export async function changePassword(user, { currentPassword, newPassword }) {
  const found = await prisma.user.findUnique({
    where: { id: user.id },
    select: { passwordHash: true },
  });
  const matches = found && (await bcrypt.compare(currentPassword, found.passwordHash));
  // 400, nu 401: utilizatorul este autentificat, doar parola curenta introdusa e gresita.
  if (!matches) {
    throw new AppError(400, 'Parola curenta este incorecta');
  }

  const passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash } });
}

export async function setProfilePicture(user, file) {
  if (!file) {
    throw new AppError(400, 'Alege o poza (campul "picture")');
  }
  const type = detectImageType(file.buffer);
  if (!type) {
    throw new AppError(400, 'Poza trebuie sa fie JPG, PNG sau WebP');
  }

  const url = await saveProfilePicture(file.buffer, type.ext);
  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { profilePicture: url },
    select: publicUserFields,
  });
  // Poza veche se sterge dupa ce cea noua e salvata, ca sa nu ramana utilizatorul fara poza.
  await deleteProfilePicture(user.profilePicture);
  return updated;
}

export async function removeProfilePicture(user) {
  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { profilePicture: null },
    select: publicUserFields,
  });
  await deleteProfilePicture(user.profilePicture);
  return updated;
}
