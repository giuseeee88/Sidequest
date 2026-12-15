import * as missionService from '../services/missionService.ts';
import type { Request, Response } from 'express';
import { parseId } from '../utils/parseId.ts';
import { MissionListDTO } from '../schemas/missionSchema.ts';

export async function createMissionController(req: Request, res: Response): Promise<void> {
    const { name, description } = req.body ?? {};
    const FkUserId = res.locals.userId as number | undefined;
    if (!name || !description || typeof FkUserId !== 'number') {
        res.status(400).json({ message: 'Dati non validi.' });
        return;
    }
    const mission = await missionService.createMission({ name, description, FkUserId });
    res.status(201).json(mission);
}

export async function getAllMissionsController(req: Request, res: Response): Promise<void> {
    const missions = await missionService.getAllMissions();
    res.status(200).json(missions);
}

export async function patchMissionController(req: Request<{ id: string }>, res: Response): Promise<void> {
    const { id } = req.params;
    const mission = await missionService.findMissionById(id);
    if (!mission) {
        res.status(404).json({ message: 'Missione non trovata.' });
        return;
    }
    const { name, description } = req.body ?? {};
    if(!name && !description) {
        res.status(400).json({ message: 'Dati non validi.' });
        return;
    }
    const updatedMission = await missionService.updateMission(name, description, mission);
    res.status(200).json(updatedMission);
    
}

export async function deleteMissionController(req: Request<{ id: string }>, res: Response): Promise<void> {
    const { id } = req.params;
    const mission = await missionService.findMissionById(id);
    if (!mission) {
        res.status(404).json({ message: 'Missione non trovata.' });
        return;
    }
    await missionService.deleteMission(mission);
    res.status(200).json({ message: `Missione con ID ${id} eliminata con successo!` });
}

export async function getSingleMissionController(req: Request<{ id: string }>, res: Response): Promise<void> {
    const { id } = req.params;
    const mission = await missionService.findMissionById(id);
    if (!mission) {
        res.status(404).json({ message: 'Missione non trovata.' });
        return;
    }
    const singleMission = await missionService.getSingleMission(id);
    res.status(200).json(singleMission);
}

export async function updateMissionVisibilityController(req: Request<{ id: string }>, res: Response): Promise<void> {
    const missionId = parseId(req.params.id);
    if (missionId === null) {
        res.status(400).json({ error: 'ID della missione non valido.' });
        return;
    }

    const mission = await missionService.findMissionById(String(missionId));

    if (!mission) {
        res.status(404).json({ message: 'Missione non trovata.' });
        return;
    }

    const updatedMission = await missionService.updateMissionVisibility(mission, !mission.isVisible);

    res.status(200).json(updatedMission);
}

export async function getMissionsByUserIdController(req: Request<{ userId: string }>, res: Response<MissionListDTO | { error: string }>
): Promise<void> {
  const userId = parseId(req.params.userId);
  if (userId === null) {
    res.status(400).json({ error: "ID utente non valido." });
    return;
  }
  const userMissions = await missionService.getMissionsByUserId(userId);
  res.status(200).json(userMissions);
}

export async function getMissionsByUserIdTodayController(req: Request<{ userId: string }>, res: Response<MissionListDTO | { error: string }>
): Promise<void> {
  const userId = parseId(req.params.userId);
  if (userId === null) {
    res.status(400).json({ error: "ID utente non valido." });
    return;
  }
  const userMissionsToday = await missionService.getMissionsByUserIdToday(userId);
  res.status(200).json(userMissionsToday);
}