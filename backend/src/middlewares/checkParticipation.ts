import type { Request, Response, NextFunction } from 'express';
import * as missionService from '../services/missionService.ts';

export const checkParticipation = {
    checkValidParticipation: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        const userId = res.locals.userId as number;
        const { missionId } = req.body ?? {};

        if (typeof missionId !== 'number' || !Number.isInteger(missionId) || missionId <= 0) {
            res.status(400).json({ error: "L'id della missione deve essere un numero intero positivo." });
            return;
        }

        try {
            const singleMission = await missionService.getSingleMission(String(missionId));

            if (!singleMission) {
                res.status(404).json({ error: "Missione non trovata." });
                return;
            }

            if (!singleMission.isVisible) {
                res.status(400).json({ error: "La missione non è più aperta alla partecipazione." });
                return;
            }

            if (userId === singleMission.FkUserId) {
                res.status(400).json({ error: "Non puoi partecipare alla tua missione." });
                return;
            }

            const alreadyParticipated = await missionService.checkIfAlreadyParticipated(userId, missionId);

            if (alreadyParticipated) {
                res.status(409).json({ error: "Hai già partecipato a questa missione." });
                return;
            }

            const userHasParticipated = await missionService.checkIfAlreadyParticipated(userId, missionId);

            if(singleMission.timer !== null && userHasParticipated) {
                    res.status(409).json({ error: "Hai già partecipato a questa missione." });
                    return;
            }
            next();
        } catch (error) {
            console.error("Errore durante la verifica della partecipazione:", error);
            res.status(500).json({ error: "Errore durante la verifica della partecipazione." });
        }
    }
};