import * as missionService from '../services/missionService.ts';
import type { Request, Response } from 'express';
import { parseId } from '../utils/parseId.ts';
import type { MissionListDTO } from '../schemas/missionSchema.ts';
import {
    MAX_MISSION_TIMER_SECONDS,
    MIN_MISSION_TIMER_SECONDS,
} from '../utils/parseTimer.ts';
import {createMissionSchema} from "../schemas/missionSchema.ts";

export async function createMissionController(req: Request, res: Response): Promise<void> {
    const parsed = createMissionSchema.safeParse(req.body);
    if (!parsed.success) {
        res.status(400).json({ message: 'I dati della missione non sono validi.' });
        return;
    }
    const { name, description, tasks, timer, preconditions, luogo } = parsed.data;
    const FkUserId = res.locals.userId as number | undefined;

    if (typeof name !== 'string' || !name.trim() || typeof description !== 'string' || !description.trim() || !Array.isArray(tasks) || tasks.length === 0 || typeof FkUserId !== 'number') {
        res.status(400).json({ message: 'I dati della missione non sono validi.' });
        return;
    }

    if (
        timer !== undefined &&
        timer !== null &&
        (typeof timer !== 'number' ||
            !Number.isInteger(timer) ||
            timer < MIN_MISSION_TIMER_SECONDS ||
            timer > MAX_MISSION_TIMER_SECONDS)
    ) {
        res.status(400).json({
            message: `Il timer deve essere un intero in secondi tra ${MIN_MISSION_TIMER_SECONDS} e ${MAX_MISSION_TIMER_SECONDS} (30 giorni), oppure null.`,
        });
        return;
    }

    if (preconditions !== undefined && preconditions !== null && typeof preconditions !== 'string') {
        res.status(400).json({ message: 'Le precondizioni devono essere una stringa o null.' });
        return;
    }

    if (luogo !== undefined && luogo !== null && typeof luogo !== 'string') {
        res.status(400).json({ message: 'Il luogo deve essere una stringa o null.' });
        return;
    }

    const validTasks: Array<{ description: string }> = [];
    
    for (const task of tasks) {
        if (!task || typeof task.description !== 'string' || !task.description.trim()) {
            res.status(400).json({ message: 'Ogni task deve avere una descrizione valida.' });
            return;
        }
        validTasks.push({ description: task.description.trim() });
    }

    const mission = await missionService.createMission({
        name: name.trim(),
        description: description.trim(),
        tasks: validTasks,
        FkUserId,
        timer: timer ?? null,
        preconditions: typeof preconditions === 'string' && preconditions.trim() ? preconditions.trim() : null,
        luogo: typeof luogo === 'string' && luogo.trim() ? luogo.trim() : null,
    });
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
    await missionService.deleteMissionOwnUser(mission);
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

    const mission = await missionService.getMissionEvenIfNotVisible(String(missionId));

    if (!mission) {
        res.status(404).json({ message: 'Missione non trovata.' });
        return;
    }

    if (mission.status === 'deleted_by_author' || mission.status === 'removed') {
        res.status(400).json({ error: 'Non puoi modificare la visibilità di una missione eliminata o rimossa definitivamente.' });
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

export async function getMissionsByUserIdTodayController(req: Request<{ userId: string }>, res: Response<MissionListDTO | { error: string }>): Promise<void> {
  const userId = parseId(req.params.userId);
  if (userId === null) {
    res.status(400).json({ error: "ID utente non valido." });
    return;
  }
  const userMissionsToday = await missionService.getMissionsByUserIdToday(userId);
  res.status(200).json(userMissionsToday);
}