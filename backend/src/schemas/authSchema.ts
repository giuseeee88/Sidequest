import { z } from "zod";

export const authCredentialsSchema = z.object({
  // Deve essere una stringa, rimuove spazi iniziali/finali (.trim), converte in minuscolo 
  // e passa il risultato a z.email() per verificare che abbia un formato email valido
  email: z.string().trim().toLowerCase().pipe(z.email("Email non valida.")),
  // Deve essere una stringa di almeno 8 caratteri
  password: z.string().min(8, "La password deve avere almeno 8 caratteri."),
});

export const loginSchema = authCredentialsSchema;

export const signUpSchema = z.object({
  // Stringa ripulita da spazi e normalizzata in minuscolo, poi validata come indirizzo email
  email: z.string().trim().toLowerCase().pipe(z.email("Email non valida.")),
  // Stringa ripulita da spazi esterni, lunga almeno 1 carattere (rifiuta stringhe vuote o di soli spazi)
  nickname: z.string().trim().min(1, "Il nickname è obbligatorio."),
  // Stringa di almeno 8 caratteri (senza trim per non alterare eventuali spazi scelti nella password)
  password: z.string().min(8, "La password deve avere almeno 8 caratteri."),
  // I termini d'uso devono essere accettati
  termsAccepted: z.literal(true)
});

// Schema per l'eliminazione account richiede le stesse credenziali del login
export const deleteAccountSchema = authCredentialsSchema;

// Schema Zod per la richiesta di reset password (POST /auth/password-resets)
export const requestPasswordResetSchema = z.object({
  // Email ripulita da spazi e normalizzata in minuscolo, poi validata come email
  email: z.string().trim().toLowerCase().pipe(z.email("Email non valida.")),
});

// Schema Zod per impostare la nuova password tramite token (PATCH /auth/password)
export const resetPasswordSchema = z.object({
  // Token JWT di reset ricevuto via email, stringa non vuota dopo il trim
  token: z.string().trim().min(1, "Il token di reset è obbligatorio."),
  // Nuova password di almeno 8 caratteri
  newPassword: z.string().min(8, "La nuova password deve avere almeno 8 caratteri."),
});

export type AuthCredentialsDTO = z.infer<typeof authCredentialsSchema>;
export type SignUpDTO = z.infer<typeof signUpSchema>;
export type RequestPasswordResetDTO = z.infer<typeof requestPasswordResetSchema>;
export type ResetPasswordDTO = z.infer<typeof resetPasswordSchema>;