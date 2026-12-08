import { createMission, getAllMissions, findMissionById, updateMission, deleteMission, getSingleMission } from '../services/missionsService.ts';
import type { Request, Response } from 'express';

  
export async function createMissionController(req: Request, res: Response): Promise<void> {
    const { name, description } = req.body ?? {};
    if (!name || !description) {
        res.status(400).json({ message: 'Dati non validi.' });
        return;
    }
    const mission = await createMission(name, description)
    res.status(201).json(mission);
}
export async function getAllMissionsController(req: Request, res: Response): Promise<void> {
    const missions = await getAllMissions();
    res.status(200).json(missions);
}

export async function patchMissionController(req: Request<{ id: string }>, res: Response): Promise<void> {
    const { id } = req.params;
    const mission = await findMissionById(id);
    if (!mission) {
        res.status(404).json({ message: 'Missione non trovata.' });
        return;
    }
    const { name, description } = req.body ?? {};
    if(!name && !description) {
        res.status(400).json({ message: 'Dati non validi.' });
        return;
    }
    const updatedMission = await updateMission(name, description, mission);
    res.status(200).json(updatedMission);
    
}

export async function deleteMissionController(req: Request<{ id: string }>, res: Response): Promise<void> {
    const { id } = req.params;
    const mission = await findMissionById(id);
    if (!mission) {
        res.status(404).json({ message: 'Missione non trovata.' });
        return;
    }
    await deleteMission(mission);
    res.status(200).json({ message: `Missione con ID ${id} eliminata con successo!` });
}

export async function getSingleMissionController(req: Request<{ id: string }>, res: Response): Promise<void> {
    const { id } = req.params;
    const mission = await findMissionById(id);
    if (!mission) {
        res.status(404).json({ message: 'Missione non trovata.' });
        return;
    }
    const singleMission = await getSingleMission(id);
    res.status(200).json(singleMission);
}