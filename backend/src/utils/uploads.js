import { randomBytes } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

export const UPLOADS_DIR = path.resolve(here, '../../uploads');
const PROFILE_DIR = path.join(UPLOADS_DIR, 'profile');

// Adresa publica a pozelor; incepe cu /api ca sa treaca prin proxy-ul Vite.
export const PROFILE_URL_PREFIX = '/api/uploads/profile/';

// Salveaza poza sub un nume generat de server (niciodata numele trimis de client).
export async function saveProfilePicture(buffer, ext) {
  await mkdir(PROFILE_DIR, { recursive: true });
  const fileName = `${randomBytes(16).toString('hex')}.${ext}`;
  await writeFile(path.join(PROFILE_DIR, fileName), buffer);
  return `${PROFILE_URL_PREFIX}${fileName}`;
}

// Sterge un fisier doar daca adresa pointeaza in folderul pozelor de profil.
export async function deleteProfilePicture(url) {
  if (!url || !url.startsWith(PROFILE_URL_PREFIX)) {
    return;
  }
  const fileName = path.basename(url);
  try {
    await unlink(path.join(PROFILE_DIR, fileName));
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error;
    }
  }
}
