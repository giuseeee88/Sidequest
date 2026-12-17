import { z } from "zod";

export const participationEnumSchema = z.enum(["pending", "approved", "abbandoned", "rejected", "expired"]);

export const participationResponseSchema = z.object({
  FkUserId: z.number().int(),
  FkMissionId: z.number().int(),
  createdAt: z.date(),
  status: participationEnumSchema,
  expiresAt: z.date().nullable(),
});

export const createParticipationSchema = z.object({
  missionId: z.number().int("L'id della missione deve essere un numero intero positivo.").positive("L'id della missione deve essere un numero intero positivo."),
});

export type ParticipationStatus = z.infer<typeof participationEnumSchema>;
export type ParticipationDTO = z.infer<typeof participationResponseSchema>;
export type CreateParticipationDTO = z.infer<typeof createParticipationSchema>;
