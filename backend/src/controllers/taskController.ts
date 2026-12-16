import type { Request, Response } from 'express';
import * as taskService from '../services/taskService.ts';
import * as missionService from '../services/missionService.ts';
import { authService } from '../services/authService.ts';
import { parseId } from '../utils/parseId.ts';

export async function getAllTaskByMissionId(req: Request<{ id: string }>, res: Response): Promise<void> {
    const missionId = parseId(req.params.id);

    if (missionId === null) {
        res.status(400).json({ error: 'ID della missione non valido.' });
        return;
    }

    const mission = await missionService.getMissionEvenIfNotVisible(String(missionId));

    if (!mission) {
        res.status(404).json({ error: 'Missione non trovata.' });
        return;
    }

    const userId = res.locals.userId as number;
    const isCreator = mission.FkUserId === userId;
    const isAdmin = await authService.checkIsAdmin(userId);

    if (!mission.isVisible && !isCreator && !isAdmin) {
        res.status(403).json({ error: 'Non sei autorizzato a visualizzare i task di questa missione.' });
        return;
    }

    if (mission.timer !== null && !isCreator && !isAdmin) {
        const isUserParticipating = await missionService.checkIfAlreadyParticipated(userId, missionId);
        if (!isUserParticipating) {
            res.status(403).json({ error: 'Non sei autorizzato a visualizzare i task di una missione a tempo senza partecipare.' });
            return;
        }
    }

    const tasks = await taskService.getAllTasksByMissionId(missionId);

    if (tasks.length === 0) {
        res.status(404).json({ error: 'Nessun task trovato per questa missione.' });
        return;
    }

    res.status(200).json(tasks);
}

export async function getSingleTaskById(req: Request<{ idTask: string }>, res: Response): Promise<void> {
    const idTask = parseId(req.params.idTask);
    
    if(idTask === null) {
        res.status(400).json({ error: 'ID del task non valido.' });
        return;
    }

    const task = await taskService.getSingleTaskById(idTask);
    if(!task) {
        res.status(404).json({ error: 'Task non trovato.' });
        return;
    }
    const mission = await missionService.getMissionByIdTask(idTask);
    if(!mission) {
        res.status(404).json({ error: 'Missione non trovata.' });
        return;
    }

    if(!mission.isVisible) {
        res.status(403).json({ error: 'Non sei autorizzato a visualizzare i task di questa missione.' });
        return;
    }

    if(mission?.id !== task?.FkMissionId) {
        res.status(400).json({ error: 'Il task non appartiene alla missione specificata.' });
        return;
    }

    res.status(200).json(task);
}

export async function updateTask(req: Request<{ idTask: string }, {}, { description?: string }>, res: Response): Promise<void> {
    const idTask = parseId(req.params.idTask);
    
    if (idTask === null) {
        res.status(400).json({ error: 'ID del task non valido.' });
        return;
    }

    const updatedTask = await taskService.updateTask(idTask, req.body);
    
    if (!updatedTask) {
        res.status(404).json({ error: 'Task non trovato.' });
        return;
    }

    res.status(200).json(updatedTask);
}

export async function deleteTask(req: Request<{ idTask: string }>, res: Response): Promise<void> {
    const idTask = parseId(req.params.idTask);
    
    if (idTask === null) {
        res.status(400).json({ error: 'ID del task non valido.' });
        return;
    }

    const deleted = await taskService.deleteTask(idTask);
    
    if (!deleted) {
        res.status(404).json({ error: 'Task non trovato.' });
        return;
    }
    
    res.status(200).json({ message: 'Task eliminato con successo.' });
}


export async function createTask(req: Request<{}, {}, { description: string, missionId: number }>, res: Response): Promise<void> {
    const missionId = parseId(req.body.missionId);
    if (missionId === null) {
        res.status(400).json({ error: 'ID della missione non valido.' });
        return;
    }
    const task = await taskService.createTask(req.body.description, missionId);
    if (!task) {
        res.status(400).json({ error: 'Impossibile creare il task.' });
        return;
    }
    if(task.FkMissionId !== missionId) {  
        res.status(400).json({ error: 'Il task non appartiene alla missione specificata.' });
        return;
    }
    res.status(201).json(task);
}

//Bisogna impedire di fare la get delle task di una missione sospesa