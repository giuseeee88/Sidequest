import {Request, Response} from 'express';
import participationService  from '../services/participationService.ts';
import { getCreatorId } from '../services/missionService.ts';
const participationController = {
    getAllSelfParticipations: async(req: Request, res: Response) => {
        const id = res.locals.userId;
        try{
            const participations = await participationService.getAllSelfParticipations(id);
            res.status(200).json(participations);
        } catch (error) {
            console.error("Errore durante il recupero delle partecipazioni:", error);
            res.status(500).json({ error: "Errore durante il recupero delle partecipazioni." });
        }
    },

    participateInMission: async (req: Request, res: Response) => {
        const userId = res.locals.userId;
        const { missionId } = req.body.missionId ?? {};
        try{
            const creatorId = await getCreatorId(missionId);
            if (userId === creatorId) {
                res.status(400).json({ error: "Non puoi partecipare alla tua missione." });
                return;
            }
            const participation = await participationService.participateInMission(userId, missionId);
            res.status(201).json(participation);
        } catch (error) {
            console.error("Errore durante la partecipazione alla missione:", error);
            res.status(500).json({ error: "Errore durante la partecipazione alla missione." });
        }
    },

    deleteParticipation: async (req: Request, res: Response) => {
        const userId = res.locals.userId;
        const { missionId } = req.body.missionId ?? {};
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