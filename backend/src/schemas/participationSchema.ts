import { z } from "zod";

// Enum Zod degli stati ammessi per una partecipazione
export const participationEnumSchema = z.enum(["pending", "approved", "abbandoned", "rejected", "expired"]);

// Schema Zod di risposta per una partecipazione
export const participationResponseSchema = z.object({
  // ID autoincrementale della partecipazione
  idParticipation: z.number().int(),
  // ID intero dell'utente partecipante
  FkUserId: z.number().int(),
  // ID intero della missione accettata
  FkMissionId: z.number().int(),
  // Data/ora di accettazione della missione
  createdAt: z.date(),
  // Stato della partecipazione validato tramite participationEnumSchema
  status: participationEnumSchema,
  // Data/ora di scadenza del timer (Date) oppure null per le missioni ordinarie
  expiresAt: z.date().nullable(),
});

// Schema Zod per partecipare a una missione (POST /participations)
export const createParticipationSchema = z.object({
  // Deve essere un numero intero 32-bit strettamente positivo (1..2147483647)
  missionId: z.number().int("L'id della missione deve essere un numero intero positivo.").positive("L'id della missione deve essere un numero intero positivo.").max(2147483647, "L'id della missione deve essere un numero intero positivo."),
});

// Schema Zod per approvare o rifiutare una partecipazione da parte dell'autore (PATCH /participations/:id)
export const updateParticipationStatusSchema = z.object({
  // ID del partecipante di cui si sta valutando la partecipazione (intero positivo 32-bit)
  participantId: z.number().int("L'id del partecipante deve essere un numero intero positivo.").positive("L'id del partecipante deve essere un numero intero positivo.").max(2147483647, "L'id del partecipante deve essere un numero intero positivo."),
  // Esito della valutazione: ammessi solo "approved" o "rejected"
  status: z.enum(["approved", "rejected"], { error: "Stato della partecipazione non valido. Deve essere 'approved' o 'rejected'." }),
});

export type ParticipationStatus = z.infer<typeof participationEnumSchema>;
export type ParticipationDTO = z.infer<typeof participationResponseSchema>;
export type CreateParticipationDTO = z.infer<typeof createParticipationSchema>;
export type UpdateParticipationStatusDTO = z.infer<typeof updateParticipationStatusSchema>;
