import { Op } from "sequelize";
import { Participation, Mission } from "../models/Database.ts";
import { AppError } from "../utils/AppError.ts";
import { calculateExpiresAt } from "../utils/parseTimer.ts";
import type { ParticipationStatus } from "../schemas/participationSchema.ts";

export async function getAllSelfParticipations(userId: number): Promise<Participation[]> {
  return Participation.findAll({
    where: { FkUserId: userId },
  });
}

export async function getAllMissionParticipationsToday(userId: number): Promise<Participation[]> {
  return Participation.findAll({
    where: { FkUserId: userId, createdAt: { [Op.gte]: new Date(new Date().setHours(0, 0, 0, 0)) } },
  });
}

export async function getAllSecretMissionParticipationsToday(userId: number): Promise<Participation[]> {
  const startOfTodayUTC = new Date();
  startOfTodayUTC.setUTCHours(0, 0, 0, 0);

  return Participation.findAll({
    where: {
      FkUserId: userId,
      createdAt: { [Op.gte]: startOfTodayUTC },
      expiresAt: { [Op.ne]: null },
    },
  });
}

export async function participateInMission(userId: number, missionId: number): Promise<Participation> {
  const mission = await Mission.findByPk(missionId);
  if (!mission) {
    throw new AppError(404, "Missione non trovata.");
  }

  const now = new Date();
  const expiresAt: Date | null = mission.timer !== null ? calculateExpiresAt(mission.timer, now) : null;
  return Participation.create({
    FkUserId: userId,
    FkMissionId: missionId,
    createdAt: now,
    status: "pending",
    expiresAt,
  });
}

export async function deleteParticipation(userId: number, missionId: number): Promise<"abandoned" | "expired" | "not_pending" | "not_found"> {
  const participation = await Participation.findOne({
    where: {
      FkUserId: userId,
      FkMissionId: missionId,
    },
    order: [["idParticipation", "DESC"]],
  });
  if (!participation) {
    return "not_found";
  }
  if (participation.status !== "pending") {
    return "not_pending";
  }
  const mission = await Mission.findByPk(missionId);
  if (mission && mission.timer !== null && participation.isExpired()) {
    await participation.update({ status: "expired" });
    return "expired";
  }
  await participation.update({ status: "abbandoned" });
  return "abandoned";
}

export async function checkIfAlreadyParticipated(userId: number, missionId: number): Promise<boolean> {
  const existing = await Participation.findOne({
    where: { FkUserId: userId, FkMissionId: missionId },
  });
  return existing !== null;
}

export async function getAllSelfParticipationsToday(userId: number): Promise<Participation[]> {
  const now = new Date();
  const startOfUtcDay = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0, 0)
  );
  const startOfNextUtcDay = new Date(startOfUtcDay.getTime() + 24 * 60 * 60 * 1000);
  return Participation.findAll({
    where: {
      FkUserId: userId,
      createdAt: { [Op.gte]: startOfUtcDay, [Op.lt]: startOfNextUtcDay },
    },
  });
}

export async function checkIfUserParticipatedInMission(userId: number, missionId: number): Promise<boolean> {
  const participation = await Participation.findOne({
    where: { FkUserId: userId, FkMissionId: missionId },
  });
  return participation !== null;
}

export async function getSingleParticipation(userId: number, missionId: number): Promise<Participation | null> {
  return Participation.findOne({
    where: { FkUserId: userId, FkMissionId: missionId },
    order: [["idParticipation", "DESC"]],
  });
}

export async function updateParticipationStatus(participation: Participation, newStatus: ParticipationStatus): Promise<Participation> {
  return participation.update({ status: newStatus });
}