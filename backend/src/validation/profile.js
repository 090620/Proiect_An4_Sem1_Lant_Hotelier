import { z } from 'zod';

export const profileSchema = z.object({
  fullName: z.string().trim().min(2, 'Numele este prea scurt').max(100, 'Numele este prea lung'),
});

export const passwordChangeSchema = z
  .object({
    currentPassword: z
      .string({ required_error: 'Parola curenta este obligatorie' })
      .min(1, 'Parola curenta este obligatorie')
      .max(72, 'Parola curenta este prea lunga'),
    newPassword: z
      .string({ required_error: 'Parola noua este obligatorie' })
      .min(8, 'Parola noua trebuie sa aiba cel putin 8 caractere')
      .max(72, 'Parola noua poate avea cel mult 72 de caractere'),
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: 'Parola noua trebuie sa fie diferita de cea curenta',
    path: ['newPassword'],
  });
