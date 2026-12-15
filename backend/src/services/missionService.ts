import { Mission, Participation } from '../models/Database.ts';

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

export async function getCreatorId(missionId: number): Promise<number | null> {
    const mission = await Mission.findByPk(missionId);
    if (!mission) {
        return null;
    }
    return mission.FkUserId;
}

export async function updateMissionVisibility(mission: Mission, visibility: boolean): Promise<Mission> {
    return mission.update({ isVisible: visibility });
}

export async function checkIfAlreadyParticipated(userId: number, missionId: number): Promise<boolean> {
    const existing = await Participation.findOne({
    where: { FkUserId: userId, FkMissionId: missionId },
    });
    return existing !== null;
}