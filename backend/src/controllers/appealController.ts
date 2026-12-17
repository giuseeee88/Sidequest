import type { Request, Response } from "express";
import * as appealService from '../services/appealService.ts';
import { parseId } from '../utils/parseId.ts';
import { authService } from "../services/authService.ts";
import { getSingleObscuredMission } from "../services/missionService.ts";
import { createAppealSchema, updateAppealStatusSchema } from "../schemas/appealSchema.ts";

export async function getAllAppeals(req: Request, res: Response): Promise<void> {
    const appeals = await appealService.getAllAppeals();
    res.status(200).json(appeals);
}

export async function getAllOwnedAppeals(req: Request, res: Response): Promise<void> {
    const userId = res.locals.userId as number;
    const appeals = await appealService.getAllOwnedAppeals(userId);
    res.status(200).json(appeals);
}

export async function createAppeal(req: Request, res: Response): Promise<void> {
    const userId = res.locals.userId as number;

    const parsed = createAppealSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Dati del ricorso non validi." });
        return;
    }

    const { description, FkMissionId: missionId } = parsed.data;
    const isBanned = await authService.checkIsBanned(userId);

    if (missionId === null && !isBanned) {
        res.status(400).json({ error: "Non sei bannato, non puoi inviare un ricorso di ban." });
        return;
    }

    if (missionId !== null && isBanned) {
        res.status(403).json({ error: "Account sospeso: puoi inviare solo un ricorso di ban." });
        return;
    }
    if (missionId !== null && !(await getSingleObscuredMission(missionId.toString()))) {
        res.status(404).json({ error: "Missione non trovata." });
        return;
    }
    try {
    const appeal = await appealService.createAppeal({
        description,
        FkUserId: userId,
        FkMissionId: missionId,
    });

    if (!appeal) {
        const errorMessage = missionId != null
        ? "Esiste già un ricorso per questa missione."
        : "Esiste già un ricorso di ban per questo utente.";
        res.status(409).json({ error: errorMessage });
        return;
    }
    
    res.status(201).json(appeal);
    }
    catch (error) {
        if(error instanceof Error)
         res.status(400).json({ error: error.message });
    }
}

export async function updateAppealStatus(req: Request<{ id: string }>, res: Response): Promise<void> {
    const appealId = parseId(req.params.id);
    if (appealId === null) {
        res.status(400).json({ error: "ID del ricorso non valido." });
        return;
    }
    const appeal = await appealService.getAppealById(appealId);
    if (!appeal) {
        res.status(404).json({ error: "Ricorso non trovato." });
        return;
    }
    if (appeal.status !== "pending") {
        res.status(400).json({ error: "Lo stato del ricorso non può essere modificato perché non è più in attesa." });
        return;
    }

    const parsed = updateAppealStatusSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Stato del ricorso non valido. Deve essere 'approved' o 'rejected'." });
        return;
    }

    const updatedAppeal = await appealService.updateAppealStatus(appeal, parsed.data.status);
    res.status(200).json(updatedAppeal);
}