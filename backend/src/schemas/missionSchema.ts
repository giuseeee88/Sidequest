import { z } from "zod";

export const missionResponseSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string(),
  isVisible: z.boolean(),
  expiresAt: z.union([z.null(), z.coerce.date()]),
  createdAt: z.coerce.date(),
  FkUserId: z.number(),
});

export const missionListResponseSchema = z.array(missionResponseSchema);

export type MissionDTO = z.infer<typeof missionResponseSchema>;
export type MissionListDTO = z.infer<typeof missionListResponseSchema>;