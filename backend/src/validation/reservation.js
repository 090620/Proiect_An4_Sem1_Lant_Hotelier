import { z } from 'zod';

export const MAX_NIGHTS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

const positiveInt = (name) =>
  z
    .number({ invalid_type_error: `${name} trebuie sa fie un numar` })
    .int(`${name} trebuie sa fie un numar intreg`)
    .positive(`${name} trebuie sa fie pozitiv`);

const isRealDate = (value) => {
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

// Data calendaristica AAAA-LL-ZZ, convertita in data la miezul noptii (UTC).
const dateSchema = z
  .string({
    required_error: 'Data este obligatorie',
    invalid_type_error: 'Data trebuie sa fie text, in formatul AAAA-LL-ZZ',
  })
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Data trebuie sa aiba formatul AAAA-LL-ZZ')
  .refine(isRealDate, 'Data nu exista')
  .transform((value) => new Date(`${value}T00:00:00.000Z`));

function todayUtc() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

export const reservationSchema = z
  .object({
    roomId: positiveInt('roomId'),
    startDate: dateSchema,
    endDate: dateSchema,
    notes: z.string().trim().max(500, 'Observatiile sunt prea lungi').nullish(),
    // Oferta se alege dupa id sau dupa cod promotional, nu amandoua.
    offerId: positiveInt('offerId').nullish(),
    promoCode: z
      .string()
      .trim()
      .min(1, 'Codul promotional este gol')
      .max(20, 'Codul promotional este prea lung')
      .transform((code) => code.toUpperCase())
      .nullish(),
  })
  .superRefine((data, ctx) => {
    const issue = (path, message) =>
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: [path], message });

    if (data.startDate < todayUtc()) {
      issue('startDate', 'Data de check-in nu poate fi in trecut');
    }
    const nights = (data.endDate - data.startDate) / DAY_MS;
    if (nights < 1) {
      issue('endDate', 'Data de check-out trebuie sa fie dupa data de check-in');
    } else if (nights > MAX_NIGHTS) {
      issue('endDate', `Sejurul poate avea cel mult ${MAX_NIGHTS} de nopti`);
    }
    if (data.offerId && data.promoCode) {
      issue('promoCode', 'Trimite fie offerId, fie promoCode, nu ambele');
    }
  });

const filterId = (name) =>
  z.coerce
    .number({ invalid_type_error: `${name} invalid` })
    .int(`${name} invalid`)
    .positive(`${name} invalid`)
    .optional();

export const reservationFilterSchema = z.object({
  status: z
    .enum(['PENDING', 'CONFIRMED', 'REJECTED'], { errorMap: () => ({ message: 'Status invalid' }) })
    .optional(),
  hotelId: filterId('hotelId'),
  userId: filterId('userId'),
});

export const reservationStatusSchema = z.object({
  status: z.enum(['CONFIRMED', 'REJECTED'], {
    errorMap: () => ({ message: 'Statusul trebuie sa fie CONFIRMED sau REJECTED' }),
  }),
});
