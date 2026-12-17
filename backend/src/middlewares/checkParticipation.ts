import type { Request, Response, NextFunction } from 'express';
import * as missionService from '../services/missionService.ts';
import participationService from '../services/participationService.ts';
import { createParticipationSchema } from '../schemas/participationSchema.ts';

export const checkParticipation = {
    checkValidParticipation: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        const userId = res.locals.userId as number;
        const parsed = createParticipationSchema.safeParse(req.body ?? {});

        if (!parsed.success) {
            res.status(400).json({ error: parsed.error.issues[0]?.message ?? "L'id della missione deve essere un numero intero positivo." });
            return;
        }
        const { missionId } = parsed.data;

        try {
            const singleMission = await missionService.getMissionEvenIfNotVisible(String(missionId));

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

            const existingParticipation = await participationService.getSingleParticipation(userId, missionId);

            if (existingParticipation) {
                if (singleMission.timer !== null) {
                    res.status(409).json({ error: "Hai già partecipato a questa missione segreta a tempo." });
                    return;
                }
                if (existingParticipation.status === "pending") {
                    res.status(409).json({ error: "Hai già una partecipazione attiva per questa missione." });
                    return;
                }
                if (existingParticipation.status === "approved") {
                    res.status(409).json({ error: "Hai già completato questa missione." });
                    return;
                }
                // Se missione ordinaria con ultimo tentativo "rejected" o "abbandoned", può riprovare (RD09)
            }
            
            next();
        } catch (error) {
            console.error("Errore durante la verifica della partecipazione:", error);
            res.status(500).json({ error: "Errore durante la verifica della partecipazione." });
        }
    }
};