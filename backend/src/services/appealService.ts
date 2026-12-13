
import { Appeal, User } from '../models/Database.ts';

export async function getAllAppeals(): Promise<Appeal[]> {
  return await Appeal.findAll();
}

export async function getAllOwnedAppeals(userId: number): Promise<Appeal[]> {
  return await Appeal.findAll({
    where: {
      FkUserId: userId,
    },
  });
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
    FkMissionId: missionId ?? null,
  });
}

export async function getAppealById(appealId: number): Promise<Appeal | null> {
  return await Appeal.findByPk(appealId);
}

export async function updateAppealStatus(
  appeal: Appeal,
  newStatus: "approved" | "rejected"
): Promise<Appeal> {
  appeal.status = newStatus;
  await appeal.save();

  if (newStatus === "approved" && appeal.FkMissionId === null) {
      await unsuspendUser(appeal.FkUserId);
  }

  return appeal;
}

export async function unsuspendUser(userId: number): Promise<void> {
  await User.update(
    { dataSuspended: null },
    { where: { id: userId } }
  );
}



