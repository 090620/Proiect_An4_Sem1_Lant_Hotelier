import { z } from 'zod';

// Calea sau adresa unei imagini. Trebuie sa inceapa cu http://, https:// sau /, ca sa nu fie
// acceptate valori periculoase (de exemplu javascript:...).
export const imagePathSchema = z
  .string({ invalid_type_error: 'Calea imaginii trebuie sa fie text' })
  .trim()
  .min(1, 'Calea imaginii este goala')
  .max(500, 'Calea imaginii este prea lunga')
  .regex(/^(https?:\/\/|\/)/, 'Calea imaginii trebuie sa inceapa cu http://, https:// sau /');
