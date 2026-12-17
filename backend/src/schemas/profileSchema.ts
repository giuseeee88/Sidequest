import { z } from "zod";

// Schema Zod di risposta per il profilo pubblico: espone solo id e nickname
export const publicProfileSchema = z.object({
  // Numero identificativo dell'utente
  id: z.number(),
  // Nickname pubblico dell'utente
  nickname: z.string(),
});

// Schema di risposta per il proprietario del profilo, arricchito con i dati personali
export const ownerProfileSchema = publicProfileSchema.extend({
  email: z.email(),
  dataSuspended: z.string().nullable(),
  isBanned: z.boolean(),
});

// Schema di risposta per gli amministratori, arricchito con i campi di moderazione
export const adminProfileSchema = ownerProfileSchema.extend({
  isAdmin: z.boolean(),
  // Converte stringhe/timestamp in oggetto Date  oppure accetta null se mai loggato
  lastAccess: z.coerce.date().nullable(),
});

export const updateProfileSchema = z
  .object({
    // Email opzionale se presente rimuove spazi, converte in minuscolo e valida con z.email()
    email: z.string().trim().toLowerCase().pipe(z.email("Email non valida.")).optional(),
    // Nickname opzionale, se presente deve essere una stringa non vuota dopo il trim
    nickname: z.string().trim().min(1, "Nickname non valido.").optional(),
    // Password opzionale, se presente deve avere almeno 8 caratteri
    password: z.string().min(8, "La password deve avere almeno 8 caratteri.").optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Fornisci almeno un campo da aggiornare (email, nickname o password).",
  });


// Valida e normalizza una data di sospensione: se è nel formato DD-MM-YYYY la converte in YYYY-MM-DD, poi verifica che sia una data ISO valida
const suspendedDateSchema = z
  .string()
  .transform((val) => {
    // Divide per "-" e, se rispetta il pattern 2-2-4 (DD-MM-YYYY), inverte giorno e anno in YYYY-MM-DD
    const parts = val.split("-");
    if (parts.length === 3 && parts[0]?.length === 2 && parts[1]?.length === 2 && parts[2]?.length === 4) {
      return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }
    // Altrimenti lascia la stringa com'è per farla controllare allo step successivo
    return val;
  })
  // Verifica tramite .pipe() che il risultato sia una data ISO valida (YYYY-MM-DD)
  .pipe(z.iso.date("Formato data non valido. Usa YYYY-MM-DD, DD-MM-YYYY, \"ban\" oppure null."));

// Schema Zod per sospendere, bannare o riattivare un utente (PATCH /profiles/suspension)
export const updateSuspensionSchema = z.object({
  // Deve essere un numero intero 32-bit strettamente positivo (1..2147483647)
  userId: z.number().int("ID utente non valido.").positive("ID utente non valido.").max(2147483647, "ID utente non valido."),
  // Accetta uno tra tre valori (z.union): la stringa esatta "ban" (z.literal), null (riattivazione) o una data valida
  dataSuspended: z.union([z.literal("ban"), z.null(), suspendedDateSchema]),
});

export type PublicProfileDTO = z.infer<typeof publicProfileSchema>;
export type OwnerProfileDTO = z.infer<typeof ownerProfileSchema>;
export type AdminProfileDTO = z.infer<typeof adminProfileSchema>;
export type UpdateProfileDTO = z.infer<typeof updateProfileSchema>;
export type UpdateSuspensionDTO = z.infer<typeof updateSuspensionSchema>;

// Filtra l'oggetto utente grezzo usando .parse(): restituisce solo i campi permessi in base al ruolo di chi guarda
export function formatProfile(rawUser: unknown, viewer: { isAdmin: boolean; isOwner?: boolean }): PublicProfileDTO | OwnerProfileDTO | AdminProfileDTO {
  if (viewer.isAdmin)
    return adminProfileSchema.parse(rawUser);
  if (viewer.isOwner)
    return ownerProfileSchema.parse(rawUser);

  return publicProfileSchema.parse(rawUser);
}
