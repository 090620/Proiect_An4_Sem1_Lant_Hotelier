import { z } from 'zod';

const ratingSchema = z
  .number({
    required_error: 'Nota este obligatorie',
    invalid_type_error: 'Nota trebuie sa fie un numar',
  })
  .int('Nota trebuie sa fie un numar intreg')
  .min(1, 'Nota minima este 1')
  .max(5, 'Nota maxima este 5');

const commentSchema = z
  .string({ required_error: 'Comentariul este obligatoriu' })
  .trim()
  .min(3, 'Comentariul trebuie sa aiba cel putin 3 caractere')
  .max(1000, 'Comentariul este prea lung (maxim 1000 de caractere)');

// La creare se alege hotelul; la modificare hotelul ramane acelasi.
export const reviewCreateSchema = z.object({
  hotelId: z
    .number({
      required_error: 'hotelId este obligatoriu',
      invalid_type_error: 'hotelId trebuie sa fie un numar',
    })
    .int('hotelId trebuie sa fie un numar intreg')
    .positive('hotelId trebuie sa fie pozitiv'),
  rating: ratingSchema,
  comment: commentSchema,
});

export const reviewUpdateSchema = z.object({
  rating: ratingSchema,
  comment: commentSchema,
});

export const reviewFilterSchema = z.object({
  hotelId: z.coerce
    .number({ invalid_type_error: 'hotelId invalid' })
    .int('hotelId invalid')
    .positive('hotelId invalid')
    .optional(),
});
