import { Mission } from '../models/Database.ts';

export async function createMission(newMission: {name: string; description: string; FkUserId: number;}): Promise<Mission> {
  return Mission.create(newMission);
}

export async function getAllMissions(): Promise<Mission[]> {
  return Mission.findAll();
}

export async function findMissionById(id: string): Promise<Mission | null> {
  return Mission.findByPk(id);
}

export async function updateMission(name: string, description: string, Mission: Mission): Promise<Mission> {
    return Mission.update({ name, description });
}

export async function deleteMission(mission: Mission): Promise<void> {
    await mission.destroy();
}

export async function getSingleMission(id: string): Promise<Mission | null> {
    return Mission.findByPk(id);
}