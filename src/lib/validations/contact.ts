import { z } from 'zod';

export const contactFormSchema = z.object({
  name: z.string().trim().min(2, 'Nama minimal 2 karakter').max(100),
  email: z.string().trim().email('Format email tidak valid').max(150),
  subject: z.string().trim().min(2, 'Subjek minimal 2 karakter').max(200),
  body: z.string().trim().min(10, 'Pesan minimal 10 karakter').max(5000),
  website: z.string().optional(),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;
