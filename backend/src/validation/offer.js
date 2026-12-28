import { z } from 'zod';
import { priceSchema } from './money.js';

export const offerSchema = z.object({
  title: z.string().trim().min(2, 'Titlul este prea scurt').max(100, 'Titlul este prea lung'),
  description: z.string().trim().max(1000, 'Descrierea este prea lunga').nullish(),
  // Pretul nou nu se trimite: serverul il calculeaza din pretul vechi si procent.
  oldPrice: priceSchema,
  discountPercent: z
    .number({
      required_error: 'Procentul reducerii este obligatoriu',
      invalid_type_error: 'Procentul reducerii trebuie sa fie un numar',
    })
    .int('Procentul reducerii trebuie sa fie un numar intreg')
    .min(1, 'Procentul reducerii trebuie sa fie cel putin 1')
    .max(99, 'Procentul reducerii trebuie sa fie cel mult 99'),
  promoCode: z
    .string()
    .trim()
    .min(3, 'Codul promotional este prea scurt')
    .max(20, 'Codul promotional este prea lung')
    .regex(/^[A-Za-z0-9_-]+$/, 'Codul promotional poate contine doar litere, cifre, - si _')
    .transform((code) => code.toUpperCase())
    .nullish(),
  chainId: z
    .number({
      required_error: 'chainId este obligatoriu',
      invalid_type_error: 'chainId trebuie sa fie un numar',
    })
    .int('chainId trebuie sa fie un numar intreg')
    .positive('chainId trebuie sa fie pozitiv'),
});

export const offerFilterSchema = z.object({
  chainId: z.coerce
    .number({ invalid_type_error: 'chainId invalid' })
    .int('chainId invalid')
    .positive('chainId invalid')
    .optional(),
});
