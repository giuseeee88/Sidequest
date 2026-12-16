import type { Request, Response } from 'express';
import { checkIfMissionHasActiveParticipations, findMissionById } from '../services/missionService.ts';
import { parseId } from '../utils/parseId.ts';
import { getSingleTaskById } from '../services/taskService.ts';

export async function checkMissionOwner(req: Request, res: Response, next: Function) {
    const userId = res.locals.userId as number | undefined;

    if (typeof userId !== 'number') {
        res.status(401).json({ error: 'Utente non autenticato.' });
        return;
    }

    const missionId = parseId(req.params.id);
    
    if (missionId === null) {
        res.status(400).json({ error: 'ID della missione non valido.' });
        return;
    }

    const mission = await findMissionById(String(missionId));

    if (!mission) {
        res.status(404).json({ error: 'Missione non trovata' });
        return;
    }

    if (mission.FkUserId !== Number(userId)) {
        res.status(403).json({ error: 'Non sei l\'autore di questa missione' });
        return;
    }

    next();
}

export async function checkMissionHasActiveParticipations(req: Request, res: Response, next: Function) {
    const missionId = parseId(req.params.id);
    const missionexists = await findMissionById(String(missionId));

    if (!missionexists) {
        res.status(404).json({ error: 'Missione non trovata' });
        return;
    }
    const hasParticipations = await checkIfMissionHasActiveParticipations(missionexists.id);
    
    if (hasParticipations) {
        res.status(400).json({ error: 'La missione ha partecipazioni e non può essere eliminata.' });
        return;
    }
    next();
}

export async function checkMissionIsVisible(req: Request, res: Response, next: Function) {
    const missionId = parseId(req.params.id);
    const missionexists = await findMissionById(String(missionId));

    if (!missionexists) {
        res.status(404).json({ error: 'Missione non trovata' });
        return;
    }

    if (!missionexists.isVisible) {
        res.status(400).json({ error: 'La missione non è visibile.' });
        return;
    }

    next();
}

export async function checkTaskOwner(req: Request, res: Response, next: Function) {
    checkMissionOwner(req, res, next);

    const userId = res.locals.userId as number | undefined;

    if (typeof userId !== 'number') {
        res.status(401).json({ error: 'Utente non autenticato.' });
        return;
    }

    const taskId = parseId(req.params.idTask);

    if (taskId === null) {
        res.status(400).json({ error: 'ID del task non valido.' });
        return;
    }

    const task = await getSingleTaskById(taskId);

    if (!task) {
        res.status(404).json({ error: 'Task non trovato' });
        return;
    }

    const mission = await findMissionById(String(task.FkMissionId));

    if (!mission) {
        res.status(404).json({ error: 'Missione non trovata' });
        return;
    }

    if (mission.FkUserId !== Number(userId)) {
        res.status(403).json({ error: 'Non sei l\'autore di questa missione e quindi non puoi modificare questo task' });
        return;
    }

    next();
}