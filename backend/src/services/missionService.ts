import { Mission, Participation, Task } from '../models/Database.ts';
import {missionCategoryEnum, missionListResponseSchema, type MissionListDTO} from "../schemas/missionSchema.ts";
import { Op } from "sequelize";
import { createTask } from './taskService.ts';
import { z } from "zod";
import type { SearchMissionsQueryDTO } from "../schemas/missionSchema.ts";
export async function createMission(newMission: {name: string; description: string;
  tasks: Array<{ description: string }>;
  FkUserId: number;
  timer?: number | null;
  preconditions?: string | null;
  location?: string | null;
  category?: z.infer<typeof missionCategoryEnum>;
}): Promise<Mission> {
  const mission = await Mission.create({
    name: newMission.name,
    description: newMission.description,
    FkUserId: newMission.FkUserId,
    timer: newMission.timer ?? null,
    preconditions: newMission.preconditions ?? null,
    location: newMission.location ?? null,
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

export async function findMissionById(id: string): Promise<Mission | null> {
  return Mission.findOne({where: { isVisible: true, id: id}});
}

export async function updateMission(
  updates: { name?: string; description?: string },
  mission: Mission
): Promise<Mission> {
    return mission.update(updates);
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

export async function updateMissionVisibility(mission: Mission, visibility: boolean): Promise<Mission> {
    return mission.update({
      isVisible: visibility,
      status: visibility ? "active" : "suspended",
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
    return Mission.findOne({where: { id: id, isVisible: false, status: "suspended" }});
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