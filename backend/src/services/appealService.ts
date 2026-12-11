import { Appeal } from '../models/Database.ts';

export async function getAllAppeals(): Promise<Appeal[]> {
  return Appeal.findAll();
}

export async function createAppeal(newAppeal: { description: string; FkUserId: number; FkMissionId?: number | null; }): Promise<Appeal | null> {
  const missionId = newAppeal.FkMissionId ?? null;

  const existingAppeal = await Appeal.findOne({
    where: {
      FkUserId: newAppeal.FkUserId,
      FkMissionId: missionId,
    },
  });

  if (existingAppeal) return null;

  return Appeal.create({
    description: newAppeal.description,
    FkUserId: newAppeal.FkUserId,
    FkMissionId: missionId,
  });
}