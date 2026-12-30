import type { Request, Response, NextFunction } from "express";
import * as missionService from "../services/missionService.ts";
import * as taskService from "../services/taskService.ts";
import { parseId } from "../utils/parseId.ts";

export async function checkTaskOwner(req: Request, res: Response, next: NextFunction): Promise<void> {
  const userId = res.locals.userId as number | undefined;

  if (typeof userId !== "number") {
    res.status(401).json({ error: "Utente non autenticato." });
    return;
  }

  const missionId = parseId(req.params.id);

  if (missionId === null) {
    res.status(400).json({ error: "ID della missione non valido." });
    return;
  }

  const taskId = parseId(req.params.idTask);

  if (taskId === null) {
    res.status(400).json({ error: "ID del task non valido." });
    return;
  }

  const task = await taskService.getSingleTaskById(taskId);

  if (!task || task.FkMissionId !== missionId) {
    res.status(404).json({ error: "Task non trovato per questa missione." });
    return;
  }

  const mission = await missionService.findMissionById(String(missionId));

  if (!mission) {
    res.status(404).json({ error: "Missione non trovata." });
    return;
  }

  if (mission.FkUserId !== userId) {
    res.status(403).json({ error: "Non sei l'autore di questa missione e quindi non puoi modificare questo task." });
    return;
  }

  next();
}
