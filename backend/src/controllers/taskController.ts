import type { Request, Response } from 'express';
import * as taskService from '../services/taskService.ts';
import * as missionService from '../services/missionService.ts';
import { authService } from '../services/authService.ts';
import { parseId } from '../utils/parseId.ts';
import participationService from '../services/participationService.ts';
import { createTaskSchema, updateTaskSchema } from '../schemas/taskSchema.ts';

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

export async function getSingleTaskById(
  req: Request<{ id: string; idTask: string }>,
  res: Response
): Promise<void> {
  const missionId = parseId(req.params.id);
  const idTask = parseId(req.params.idTask);

  if (missionId === null || idTask === null) {
    res.status(400).json({ error: "Parametri ID non validi." });
    return;
  }

  const task = await taskService.getSingleTaskById(idTask);
  if (!task) {
    res.status(404).json({ error: "Task non trovato." });
    return;
  }

  // Verifica subito che il task appartenga alla missione richiesta nell'URL
  if (task.FkMissionId !== missionId) {
    res.status(400).json({ error: "Il task non appartiene alla missione specificata." });
    return;
  }

  
  const mission = await missionService.getSingleMission(missionId.toString());
  if (!mission) {
    res.status(404).json({ error: "Missione non trovata." });
    return;
  }

  if (!mission.isVisible) {
    res.status(403).json({ error: "Non sei autorizzato a visualizzare i task di questa missione." });
    return;
  }

  // Se la missione ha un timer (missione segreta a tempo), l'utente deve essere autore, admin o partecipante
  const hasTimer = mission.timer !== null && mission.timer !== undefined;
  if (hasTimer) {
    const userId = res.locals.userId as number | undefined;
    if (!userId) {
      res.status(401).json({ error: "Utente non autenticato." });
      return;
    }

    const isCreator = mission.FkUserId === userId;
    const isAdmin = await authService.checkIsAdmin(userId);
    if (!isCreator && !isAdmin) {
      const isParticipant = await participationService.checkIfAlreadyParticipated(userId, missionId);
      if (!isParticipant) {
        res.status(403).json({
          error: "Devi partecipare alla missione segreta a tempo per visualizzarne gli obiettivi.",
        });
        return;
      }
    }
  }

  res.status(200).json(task);
}

export async function updateTask(req: Request<{ idTask: string }>, res: Response): Promise<void> {
    const idTask = parseId(req.params.idTask);
    
    if (idTask === null) {
        res.status(400).json({ error: 'ID del task non valido.' });
        return;
    }

    const parsed = updateTaskSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Dati del task non validi.' });
        return;
    }

    const updatedTask = await taskService.updateTask(idTask, parsed.data);
    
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

export async function createTask(req: Request<{ id: string }>, res: Response): Promise<void> {
    const missionId = parseId(req.params.id);
    if (missionId === null) {
        res.status(400).json({ error: 'ID della missione non valido.' });
        return;
    }

    const parsed = createTaskSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'La descrizione del task è obbligatoria.' });
        return;
    }

    const task = await taskService.createTask(parsed.data.description, missionId);
    if (!task) {
        res.status(400).json({ error: 'Impossibile creare il task.' });
        return;
    }
    res.status(201).json(task);
}

//Bisogna impedire di fare la get delle task di una missione sospesa