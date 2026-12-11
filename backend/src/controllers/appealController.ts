import type { Request, Response } from "express";
import * as appealService from '../services/appealService.ts';

export async function getAllAppeals(req: Request, res: Response): Promise<void> {
    const appeals = await appealService.getAllAppeals();
    res.status(200).json(appeals);
}

export async function createAppeal(req: Request, res: Response): Promise<void> {
    const { description, FkMissionId } = req.body ?? {};
    const userId = res.locals.userId as number;

    if (typeof description !== "string" || !description.trim()) {
        res.status(400).json({ error: "La descrizione del ricorso è obbligatoria." });
        return;
    }

    if (FkMissionId !== undefined && FkMissionId !== null && typeof FkMissionId !== "number") {
        res.status(400).json({ error: "FkMissionId deve essere un numero o null." });
        return;
    }

    const appeal = await appealService.createAppeal({
        description: description.trim(),
        FkUserId: userId,
        FkMissionId: FkMissionId ?? null,
    });

    if (!appeal) {
        const errorMessage = FkMissionId != null
        ? "Esiste già un ricorso per questa missione."
        : "Esiste già un ricorso di ban per questo utente.";
        res.status(409).json({ error: errorMessage });
        return;
    }

    res.status(201).json(appeal);
}