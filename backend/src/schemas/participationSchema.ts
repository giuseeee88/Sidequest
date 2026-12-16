import {z} from "zod";

export const participationResponseSchema = z.object({
  FkUserId: z.number().int(),
  FkMissionId: z.number().int(),
  createdAt: z.date(),
  status: z.enum(["pending", "approved", "abbandoned", "rejected", "expired"]),
  expiresAt: z.date().nullable(),
});

export const participationEnumSchema = z.enum(["pending", "approved", "abbandoned", "rejected", "expired"]);