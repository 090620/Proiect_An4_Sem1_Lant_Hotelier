import { z } from 'zod';
import { imagePathSchema } from './image.js';

export const galleryImageSchema = z.object({
  imageName: z
    .string()
    .trim()
    .min(1, 'Numele imaginii este obligatoriu')
    .max(100, 'Numele imaginii este prea lung'),
  imagePath: imagePathSchema,
  hotelId: z
    .number({
      required_error: 'hotelId este obligatoriu',
      invalid_type_error: 'hotelId trebuie sa fie un numar',
    })
    .int('hotelId trebuie sa fie un numar intreg')
    .positive('hotelId trebuie sa fie pozitiv'),
});

export const galleryFilterSchema = z.object({
  hotelId: z.coerce
    .number({ invalid_type_error: 'hotelId invalid' })
    .int('hotelId invalid')
    .positive('hotelId invalid')
    .optional(),
});
