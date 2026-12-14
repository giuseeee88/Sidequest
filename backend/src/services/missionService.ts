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

/* todo! richiamare questa funzione nel controller per ottenere l'id del creatore della missione
    per verificare che l'utente non stia partecipando alla propria missione
*/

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