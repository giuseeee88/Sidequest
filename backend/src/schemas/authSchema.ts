import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Email non valida."),
  password: z.string().min(1, "La password è obbligatoria."),
});

export const signUpSchema = z.object({
  email: z.email("Email non valida."),
  nickname: z.string().trim().min(1, "Il nickname è obbligatorio."),
  password: z.string().min(8, "La password deve avere almeno 8 caratteri."),
});

export const deleteAccountSchema = loginSchema; 

export type LoginDTO = z.infer<typeof loginSchema>;
export type SignUpDTO = z.infer<typeof signUpSchema>;
export type DeleteAccountDTO = z.infer<typeof deleteAccountSchema>;