import { Op } from "sequelize";
import { Participation, Mission } from "../models/Database.ts";
import { calculateExpiresAt } from "../utils/parseTimer.ts";
import type { ParticipationStatus } from "../schemas/participationSchema.ts";

export async function getAllSelfParticipations(userId: number): Promise<Participation[]> {
  try {
    const participations = await Participation.findAll({
      where: { FkUserId: userId },
    });
    return participations;
  } catch (error) {
    console.error("Errore durante il recupero delle partecipazioni:", error);
    throw new Error("Errore durante il recupero delle partecipazioni.");
  }
}

export async function getAllMissionParticipationsToday(userId: number): Promise<Participation[]> {
  try {
    const participations = await Participation.findAll({
      where: { FkUserId: userId, createdAt: { [Op.gte]: new Date(new Date().setHours(0, 0, 0, 0)) } },
    });
    return participations;
  } catch (error) {
    console.error("Errore durante il recupero delle partecipazioni:", error);
    throw new Error("Errore durante il recupero delle partecipazioni.");
  }
}

export async function getAllSecretMissionParticipationsToday(userId: number): Promise<Participation[]> {
  try {
    const startOfTodayUTC = new Date();
    startOfTodayUTC.setUTCHours(0, 0, 0, 0);

    const participations = await Participation.findAll({
      where: {
        FkUserId: userId,
        createdAt: { [Op.gte]: startOfTodayUTC },
        expiresAt: { [Op.ne]: null },
      },
    });

    return participations;
  } catch (error) {
    console.error("Errore durante il recupero delle partecipazioni:", error);
    throw new Error("Errore durante il recupero delle partecipazioni.");
  }
}

export async function participateInMission(userId: number, missionId: number): Promise<Participation> {
  try {
    const mission = await Mission.findByPk(missionId);
    if (!mission) {
      throw new Error("Missione non trovata.");
    }
    const now = new Date();
    const expiresAt: Date | null = mission.timer !== null ? calculateExpiresAt(mission.timer, now) : null;
    const participation = await Participation.create({
      FkUserId: userId,
      FkMissionId: missionId,
      createdAt: now,
      status: "pending",
      expiresAt,
    });
    return participation;
  } catch (error) {
    console.error("Errore durante la partecipazione alla missione:", error);
    throw new Error("Errore durante la partecipazione alla missione.");
  }
}

export async function deleteParticipation(
  userId: number,
  missionId: number
): Promise<"abandoned" | "expired" | "not_pending" | "not_found"> {
  try {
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
  } catch (error) {
    console.error("Errore durante l'eliminazione della partecipazione:", error);
    throw new Error("Errore durante l'eliminazione della partecipazione.");
  }
}

export async function checkIfAlreadyParticipated(userId: number, missionId: number): Promise<boolean> {
  try {
    const existing = await Participation.findOne({
      where: { FkUserId: userId, FkMissionId: missionId },
    });
    return existing !== null;
  } catch (error) {
    console.error("Errore durante il controllo della partecipazione:", error);
    throw new Error("Errore durante il controllo della partecipazione.");
  }
}

export async function getAllSelfParticipationsToday(userId: number): Promise<Participation[]> {
  const now = new Date();
  const startOfUtcDay = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0, 0)
  );
  const startOfNextUtcDay = new Date(startOfUtcDay.getTime() + 24 * 60 * 60 * 1000);
  return await Participation.findAll({
    where: {
      FkUserId: userId,
      createdAt: { [Op.gte]: startOfUtcDay, [Op.lt]: startOfNextUtcDay },
    },
  });
}

export async function checkIfUserParticipatedInMission(userId: number, missionId: number): Promise<boolean> {
  try {
    const participation = await Participation.findOne({
      where: { FkUserId: userId, FkMissionId: missionId },
    });
    return participation !== null;
  } catch (error) {
    console.error("Errore durante il controllo della partecipazione:", error);
    throw new Error("Errore durante il controllo della partecipazione.");
  }
}

export async function getSingleParticipation(userId: number, missionId: number): Promise<Participation | null> {
  try {
    const participation = await Participation.findOne({
      where: { FkUserId: userId, FkMissionId: missionId },
      order: [["idParticipation", "DESC"]],
    });
    return participation;
  } catch (error) {
    console.error("Errore durante il recupero della partecipazione:", error);
    throw new Error("Errore durante il recupero della partecipazione.");
  }
}

export async function updateParticipationStatus(
  participation: Participation,
  newStatus: ParticipationStatus
): Promise<Participation> {
  try {
    const updatedParticipation = await participation.update({ status: newStatus });
    return updatedParticipation;
  } catch (error) {
    console.error("Errore durante l'aggiornamento dello stato della partecipazione:", error);
    throw new Error("Errore durante l'aggiornamento dello stato della partecipazione.");
  }
}
