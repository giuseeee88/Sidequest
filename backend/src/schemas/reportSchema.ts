import {z} from "zod";

export const reportSchema = z.object({
  FkMissionId: z.number().int().positive().nullable(),
  fkUserIdReporter: z.number().int().positive(),
  fkUserIdReported: z.number().int().positive().nullable(),
  reason: z.string().max(255),
});
