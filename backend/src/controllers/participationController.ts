import type { Request, Response } from 'express';
import participationService from '../services/participationService.ts';
import { getRemainingTime } from '../utils/parseTimer.ts';

const participationController = {
    getAllSelfParticipations: async(req: Request, res: Response) => {
        const id = res.locals.userId;
        try{
            const participations = await participationService.getAllSelfParticipations(id);
            const serverNow = new Date();
            const response = participations.map((participation) => ({
                ...participation.toJSON(),
                remainingTime: getRemainingTime(participation.expiresAt, serverNow),
                serverNow,
            }));
            res.status(200).json(response);
        } catch (error) {
            console.error("Errore durante il recupero delle partecipazioni:", error);
            res.status(500).json({ error: "Errore durante il recupero delle partecipazioni." });
        }
    },

    participateInMission: async (req: Request, res: Response) => {
        const userId = res.locals.userId;
        const { missionId } = req.body ?? {};
        try {
            const participation = await participationService.participateInMission(userId, missionId);
            const serverNow = new Date();
            res.status(201).json({
                ...participation.toJSON(),
                remainingTime: getRemainingTime(participation.expiresAt, serverNow),
                serverNow,
            });
        } catch (error) {
            console.error("Errore durante la partecipazione alla missione:", error);
            res.status(500).json({ error: "Errore durante la partecipazione alla missione." });
        }
    },

    deleteParticipation: async (req: Request<{ missionId: string }, {}>, res: Response) => {
        const userId = res.locals.userId;
        const missionId  = parseInt(req.params.missionId);
        try {
            const participation = await participationService.deleteParticipation(userId, missionId);
            if (!participation) {
                res.status(404).json({ error: "Partecipazione non trovata." });
                return;
            }
            res.status(200).json({ message: "Partecipazione eliminata con successo." });
        } catch (error) {
            console.error("Errore durante l'eliminazione della partecipazione:", error);
            res.status(500).json({ error: "Errore durante l'eliminazione della partecipazione." });
        }
    }
}
export default participationController;