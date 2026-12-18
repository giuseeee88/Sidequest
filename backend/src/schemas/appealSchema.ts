import { z } from "zod";

export const appealStatusSchema = z.enum(["pending", "approved", "rejected"]);

export const createAppealSchema = z.object({
  // Stringa trimmata non vuota, vieta soli simboli/emoji
  description: z.string().trim().min(1, "La descrizione del ricorso è obbligatoria.").regex(/[\p{L}\p{N}]/u, "La descrizione del ricorso non può contenere solo simboli o emoji."),
  // Intero positivo 32-bit per ricorso su missione, accetta null, può mancare e diventa null se omesso per ricorso di ban
  FkMissionId: z.number().int("FkMissionId deve essere un intero positivo valido o null.").positive("FkMissionId deve essere un intero positivo valido o null.").max(2147483647, "FkMissionId deve essere un intero positivo valido o null.").nullable().optional().default(null),
});

export const updateAppealStatusSchema = z.object({
  // Accetta esclusivamente "approved" o "rejected" ed impedisce di rimettere "pending" o inviare valori non previsti
  status: z.enum(["approved", "rejected"], { error: "Stato del ricorso non valido. Deve essere 'approved' o 'rejected'." }),
});


export type AppealStatus = z.infer<typeof appealStatusSchema>;
export type CreateAppealDTO = z.infer<typeof createAppealSchema>;
export type UpdateAppealStatusDTO = z.infer<typeof updateAppealStatusSchema>;
