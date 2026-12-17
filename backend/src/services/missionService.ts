import { Mission, Participation, Task } from '../models/Database.ts';
import {
  missionListResponseSchema,
  type AdminSearchMissionsQueryDTO,
  type MissionCategory,
  type MissionListDTO,
  type SearchMissionsQueryDTO,
  type UpdateMissionDTO,
} from "../schemas/missionSchema.ts";
import { Op } from "sequelize";
import { createTask } from './taskService.ts';
import { forwardGeocode } from './openStreetMapService.ts';

async function resolveCoordinates(
  location: string | null | undefined,
  lat: number | null | undefined,
  lng: number | null | undefined
): Promise<{ lat: number | null; lng: number | null }> {
  if (lat != null && lng != null) {
    return { lat, lng };
  }
  if (!location) {
    return { lat: null, lng: null };
  }
  try {
    const geocoded = await forwardGeocode(location);
    if (geocoded) {
      return { lat: geocoded.lat, lng: geocoded.lng };
    }
  } catch {
    // Fallback silenzioso se Nominatim non è disponibile (Appendice A.8)
  }
  return { lat: null, lng: null };
}

export async function createMission(newMission: {
  name: string;
  description: string;
  tasks: Array<{ description: string }>;
  FkUserId: number;
  timer?: number | null;
  preconditions?: string | null;
  location?: string | null;
  lat?: number | null;
  lng?: number | null;
  category?: MissionCategory;
}): Promise<Mission> {
  const coords = await resolveCoordinates(newMission.location, newMission.lat, newMission.lng);

  const mission = await Mission.create({
    name: newMission.name,
    description: newMission.description,
    FkUserId: newMission.FkUserId,
    timer: newMission.timer ?? null,
    preconditions: newMission.preconditions ?? null,
    location: newMission.location ?? null,
    lat: coords.lat,
    lng: coords.lng,
    category: newMission.category ?? "other",
  });

  for (const task of newMission.tasks) {
    await createTask(task.description, mission.id);
  }

  return mission;
}

export async function getAllMissions(filters: SearchMissionsQueryDTO = {}): Promise<Mission[]> {
  const where: Record<string | symbol, unknown> = {
    isVisible: true,
    status: "active",
  };

  if (filters.category) {
    where.category = filters.category;
  }

  if (filters.type === "ordinary") {
    where.timer = { [Op.is]: null };
  } else if (filters.type === "timed") {
    where.timer = { [Op.not]: null };
  }

  if (filters.q) {
    // Op.iLike è specifico di PostgreSQL: cerca sottostringhe ignorando maiuscole/minuscole
    where[Op.or] = [
      { name: { [Op.iLike]: `%${filters.q}%` } },
      { description: { [Op.iLike]: `%${filters.q}%` } },
    ];
  }

  return Mission.findAll({ where });
}

export async function getAllMissionsAdmin(filters: AdminSearchMissionsQueryDTO = {}): Promise<Mission[]> {
  const where: Record<string | symbol, unknown> = {};

  if (filters.status) {
    where.status = filters.status;
  }

  if (filters.category) {
    where.category = filters.category;
  }

  if (filters.type === "ordinary") {
    where.timer = { [Op.is]: null };
  } else if (filters.type === "timed") {
    where.timer = { [Op.not]: null };
  }

  if (filters.q) {
    where[Op.or] = [
      { name: { [Op.iLike]: `%${filters.q}%` } },
      { description: { [Op.iLike]: `%${filters.q}%` } },
    ];
  }

  return Mission.findAll({ where });
}

export async function findMissionById(id: string): Promise<Mission | null> {
  return Mission.findOne({where: { isVisible: true, id: id}});
}

export async function updateMission(
  updates: UpdateMissionDTO,
  mission: Mission
): Promise<Mission> {
  const payload: Partial<Mission> = {};

  if (updates.name !== undefined) payload.name = updates.name;
  if (updates.description !== undefined) payload.description = updates.description;
  if (updates.timer !== undefined) payload.timer = updates.timer;
  if (updates.preconditions !== undefined) payload.preconditions = updates.preconditions;
  if (updates.category !== undefined) payload.category = updates.category;

  if (updates.location !== undefined) {
    payload.location = updates.location;
    if (updates.lat === undefined && updates.lng === undefined) {
      const coords = await resolveCoordinates(updates.location, null, null);
      payload.lat = coords.lat;
      payload.lng = coords.lng;
    }
  }

  if (updates.lat !== undefined) payload.lat = updates.lat;
  if (updates.lng !== undefined) payload.lng = updates.lng;

  return mission.update(payload);
}

export async function deleteMissionOwnUser(mission: Mission): Promise<void> {
  await mission.update({
    name: "Missione eliminata",
    description: "Questa missione è stata eliminata.",
    preconditions: "",
    location: null,
    isVisible: false,
    status: "deleted_by_author",
  });
}

export async function getSingleMission(id: string): Promise<Mission | null> {
    return Mission.findOne({where: { isVisible: true, id: id}});
}


export async function getCreatorId(missionId: number): Promise<number | null> {
    const mission = await Mission.findByPk(missionId);
    if (!mission) {
        return null;
    }
    return mission.FkUserId;
}

export async function updateMissionVisibility(
  mission: Mission,
  status: "active" | "suspended" | "removed",
  moderationReason: string
): Promise<Mission> {
    return mission.update({
      isVisible: status === "active",
      status,
      moderationReason,
    });
}

export async function checkIfAlreadyParticipated(userId: number, missionId: number): Promise<boolean> {
    const existing = await Participation.findOne({
    where: { FkUserId: userId, FkMissionId: missionId },
    });
    return existing !== null;
}
export async function getMissionsByUserId(userId: number): Promise<MissionListDTO> {
  const missions = await Mission.findAll({
    where: { FkUserId: userId },
  });
  return missionListResponseSchema.parse(
    missions.map((mission) => mission.toJSON())
  );
}

export async function getMissionsByUserIdToday(userId: number): Promise<MissionListDTO> {
  const now = new Date();

  const startOfUtcDay = new Date(Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
    0, 0, 0, 0
  ));
  const startOfNextUtcDay = new Date(startOfUtcDay.getTime() + 24 * 60 * 60 * 1000);

  const missions = await Mission.findAll({
    where: {
      FkUserId: userId,
      createdAt: {
        [Op.gte]: startOfUtcDay,
        [Op.lt]: startOfNextUtcDay,
      },
    },
  });

  return missionListResponseSchema.parse(
    missions.map((mission) => mission.toJSON())
  );
}

export async function checkIfMissionHasActiveParticipations(missionId: number): Promise<boolean> {
    const participations = await Participation.findAll({
        where: { FkMissionId: missionId},
    });
    return participations.length > 0;
}

export async function getAllTasksByMissionId(missionId: number): Promise<Task[]> {
    return Task.findAll({
        where: { FkMissionId: missionId },
    });
}

export async function getSingleObscuredMission(id: string): Promise<Mission | null> {
    return Mission.findOne({
      where: {
        id: id,
        isVisible: false,
        status: { [Op.in]: ["suspended", "removed"] },
      },
    });
}

export async function getMissionEvenIfNotVisible(id: string): Promise<Mission | null> {
    return Mission.findOne({where: { id: id }});
}

export async function adminDeleteMission(mission: Mission): Promise<void> {
    await mission.destroy();
}

export async function getMissionByIdTask(taskId: number): Promise<Mission | null> {
    const task = await Task.findByPk(taskId);
    if (!task) {
        return null;
    }
    return Mission.findByPk(task.FkMissionId);
}