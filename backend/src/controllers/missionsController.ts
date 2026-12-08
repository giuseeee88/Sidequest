import { createMission, getAllMissions } from '../services/missionsService.ts';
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