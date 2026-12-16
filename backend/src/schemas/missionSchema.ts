import { z } from "zod";

export const missionResponseSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string(),
  isVisible: z.boolean(),
  timer: z.number().int().nullable(),
  createdAt: z.coerce.date(),
  FkUserId: z.number(),
});

export const missionListResponseSchema = z.array(missionResponseSchema);

export type MissionDTO = z.infer<typeof missionResponseSchema>;
export type MissionListDTO = z.infer<typeof missionListResponseSchema>;