import { Appeal, User, Participation, Mission } from "../models/Database.ts";
import type { CreateAppealDTO } from "../schemas/appealSchema.ts";
import * as missionService from "./missionService.ts";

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

export type CreateAppealResult =
  | { ok: true; appeal: Appeal }
  | { ok: false; status: 400 | 404 | 409; error: string };

export async function createAppeal(userId: number, dto: CreateAppealDTO): Promise<CreateAppealResult> {
  const missionId = dto.FkMissionId;

  if (missionId !== null) {
    const mission = await missionService.getMissionEvenIfNotVisible(String(missionId));

    if (!mission) {
      return { ok: false, status: 404, error: "Missione non trovata." };
    }

    const isOwner = mission.FkUserId === userId;
    const participation = isOwner ? null : await Participation.findOne({
      where: { FkUserId: userId, FkMissionId: missionId },
    });

    if (!isOwner && !participation) {
      return {
        ok: false,
        status: 400,
        error: "Non puoi fare ricorso per una missione a cui non hai partecipato o che non hai creato.",
      };
    }
  }

  const existingAppeal = await Appeal.findOne({
    where: {
      FkUserId: userId,
      FkMissionId: missionId,
      status: "pending",
    },
  });

  if (existingAppeal) {
    const error = missionId !== null
      ? "Esiste già un ricorso per questa missione."
      : "Esiste già un ricorso di ban per questo utente.";
    return { ok: false, status: 409, error };
  }

  const appeal = await Appeal.create({
    ...dto,
    FkUserId: userId,
  });

  return { ok: true, appeal };
}

export async function getAppealById(appealId: number): Promise<Appeal | null> {
  return await Appeal.findByPk(appealId);
}

export async function updateAppealStatus(appeal: Appeal, newStatus: "approved" | "rejected"): Promise<Appeal> {
  appeal.status = newStatus;
  await appeal.save();

  if (newStatus === "approved") {
    if (appeal.FkMissionId === null) await unsuspendUser(appeal.FkUserId);
    else {
      await Mission.update(
        { isVisible: true, status: "active" },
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