import { z } from 'zod';
import { imagePathSchema } from './image.js';

export const eventSchema = z.object({
  title: z.string().trim().min(2, 'Titlul este prea scurt').max(150, 'Titlul este prea lung'),
  description: z.string().trim().max(2000, 'Descrierea este prea lunga').nullish(),
  image: imagePathSchema.nullish(),
  // Data si ora in format ISO 8601, de exemplu 2026-12-31T20:00:00Z
  startsAt: z
    .string({
      required_error: 'Data evenimentului este obligatorie',
      invalid_type_error: 'Data evenimentului trebuie sa fie text',
    })
    .datetime({
      offset: true,
      message: 'Data trebuie sa fie in format ISO 8601, de exemplu 2026-12-31T20:00:00Z',
    })
    .transform((value) => new Date(value)),
  location: z.string().trim().max(200, 'Locatia este prea lunga').nullish(),
  chainId: z
    .number({
      required_error: 'chainId este obligatoriu',
      invalid_type_error: 'chainId trebuie sa fie un numar',
    })
    .int('chainId trebuie sa fie un numar intreg')
    .positive('chainId trebuie sa fie pozitiv'),
});

export const eventFilterSchema = z.object({
  chainId: z.coerce
    .number({ invalid_type_error: 'chainId invalid' })
    .int('chainId invalid')
    .positive('chainId invalid')
    .optional(),
  // ?upcoming=true arata doar evenimentele care nu au inceput inca
  upcoming: z
    .enum(['true', 'false'], {
      errorMap: () => ({ message: 'upcoming trebuie sa fie true sau false' }),
    })
    .transform((value) => value === 'true')
    .optional(),
});
