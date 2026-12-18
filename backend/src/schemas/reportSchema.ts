import { z } from "zod";

// Enum Zod di tutti gli stati possibili di un report nel database
export const reportStatusSchema = z.enum(["pending", "accepted", "rejected"]);
export default reportStatusSchema;
export type ReportStatus = z.infer<typeof reportStatusSchema>;
// Schema Zod per la creazione di un report (POST /reports): valida req.body con .safeParse() e rimuove campi extra
export const createReportSchema = z
  .object({
    // ID della missione segnalata (intero positivo 32-bit opzionale/nullable: diventa null se omesso per segnalare solo un utente)
    FkMissionId: z.number().int("ID missione non valido.").positive("ID missione non valido.").max(2147483647, "ID missione non valido.").nullable().optional().default(null),
    // ID dell'utente segnalato (intero positivo 32-bit opzionale/nullable: diventa null se omesso per segnalare solo una missione)
    fkUserIdReported: z.number().int("ID utente segnalato non valido.").positive("ID utente segnalato non valido.").max(2147483647, "ID utente segnalato non valido.").nullable().optional().default(null),
    // Motivo della segnalazione: trimmato, tra 1 e 255 caratteri, regex /[\p{L}\p{N}]/u (vieta soli simboli o emoji)
    reason: z.string().trim().min(1, "Il motivo della segnalazione è obbligatorio.").max(255, "Il motivo non può superare i 255 caratteri.").regex(/[\p{L}\p{N}]/u, "Il motivo non può contenere solo simboli o emoji."),
  })
  // Controllo sull'intero oggetto: almeno uno tra FkMissionId e fkUserIdReported deve essere valorizzato
  .refine((data) => data.FkMissionId !== null || data.fkUserIdReported !== null, {
    message: "Devi specificare almeno una missione (FkMissionId) o un utente (fkUserIdReported) da segnalare.",
  });

// Schema Zod per la decisione motivata dell'admin su un report (PATCH /reports/:id, R14)
export const adminReportDecisionSchema = z.object({
  // Accetta solo "approve" o "reject"
  decision: z.enum(["approve", "reject"], { error: 'Decisione non valida. Deve essere "approve" o "reject".' }),
  // Motivazione obbligatoria della decisione (R14): trimmata, tra 1 e 500 caratteri, regex /[\p{L}\p{N}]/u (vieta soli simboli/emoji)
  decisionReason: z.string().trim().min(1, "La motivazione della decisione è obbligatoria.").max(500, "La motivazione non può superare i 500 caratteri.").regex(/[\p{L}\p{N}]/u, "La motivazione non può contenere solo simboli o emoji."),
  // Azione sulla missione se approvato: "suspend" (default) o "remove" (rimozione definitiva, UC19)
  missionAction: z.enum(["suspend", "remove"]).optional().default("suspend"),
  // Se true e il report riguarda un utente, applica ban permanente invece di sospensione temporanea (7 giorni)
  banUser: z.boolean().optional().default(false),
});

// Tipi TypeScript ricavati automaticamente dagli schemi Zod
export type CreateReportDTO = z.infer<typeof createReportSchema>;
export type AdminReportDecisionDTO = z.infer<typeof adminReportDecisionSchema>;
