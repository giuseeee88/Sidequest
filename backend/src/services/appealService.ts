
import { Appeal, User, Participation, Mission } from '../models/Database.ts';
import { findMissionById } from './missionService.ts';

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
  let missionId: number;
  if(newAppeal.FkMissionId != null) {
    missionId = newAppeal.FkMissionId;
  }
  else throw new Error("Missione non trovata.");
  
  const mission =  await findMissionById(missionId.toString());
  const checkUserParticipatedInMission =  await Participation.findOne({
    where: {
      FkUserId: newAppeal.FkUserId,
      FkMissionId: missionId,
    },
  });
  const checkUserIsOwnerOfMission = mission?.FkUserId === newAppeal.FkUserId;

  if(!checkUserParticipatedInMission && !checkUserIsOwnerOfMission) {
    throw new Error("Non puoi fare ricorso per una missione a cui non hai partecipato o che non hai creato.");
  }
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

  if (newStatus === "approved") {
    if (appeal.FkMissionId === null) {
      await unsuspendUser(appeal.FkUserId);
    } else {
      await Mission.update(
        { isVisible: true },
        { where: { id: appeal.FkMissionId } }
      );
    }
    await appeal.destroy();

  }

  return appeal;
}

export async function unsuspendUser(userId: number): Promise<void> {
  await User.update(
    { dataSuspended: null, isBanned: false },
    { where: { id: userId } }
  );
}



