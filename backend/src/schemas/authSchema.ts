import { z } from "zod";

export const loginSchema = z.object({
  // Deve essere una stringa, rimuove spazi iniziali/finali (.trim), converte in minuscolo 
  // e passa il risultato a z.email() per verificare che abbia un formato email valido
  email: z.string().trim().toLowerCase().pipe(z.email("Email non valida.")),
  // Deve essere una stringa di almeno 8 caratteri
  password: z.string().min(8, "La password deve avere almeno 8 caratteri."),
});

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

// Schema per l'eliminazione account richiedele stesse credenziali del login
export const deleteAccountSchema = loginSchema;

export type LoginDTO = z.infer<typeof loginSchema>;
export type SignUpDTO = z.infer<typeof signUpSchema>;
export type DeleteAccountDTO = z.infer<typeof deleteAccountSchema>;
