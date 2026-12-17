import type { Request, Response } from 'express';
import participationService from '../services/participationService.ts';
import { getRemainingTime } from '../utils/parseTimer.ts';
import { parseId } from '../utils/parseId.ts';
import { createParticipationSchema, participationEnumSchema } from '../schemas/participationSchema.ts';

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
        const parsed = createParticipationSchema.safeParse(req.body ?? {});
        if (!parsed.success) {
            res.status(400).json({ error: parsed.error.issues[0]?.message ?? "L'id della missione deve essere un numero intero positivo." });
            return;
        }
        const { missionId } = parsed.data;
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

    deleteParticipation: async (req: Request, res: Response) => {
        const userId = res.locals.userId;
        const missionId = parseId(req.params.id);
        if (missionId === null) {
            res.status(400).json({ error: "ID della missione non valido." });
            return;
        }
        try {
            const result = await participationService.deleteParticipation(userId, missionId);
            if (result === "not_found") {
                res.status(404).json({ error: "Partecipazione non trovata." });
                return;
            }
            if (result === "expired") {
                res.status(400).json({ error: "La missione a tempo è già scaduta e non può essere abbandonata." });
                return;
            }
            if (result === "not_pending") {
                res.status(400).json({ error: "La partecipazione non è più in corso e non può essere abbandonata." });
                return;
            }
            res.status(200).json({ message: "Partecipazione eliminata con successo." });
        } catch (error) {
            console.error("Errore durante l'eliminazione della partecipazione:", error);
            res.status(500).json({ error: "Errore durante l'eliminazione della partecipazione." });
        }
    },

    updateUserParticipation: async(req: Request, res: Response) => {
        const userId = res.locals.userId;
        const parsedStatus = participationEnumSchema.safeParse(req.body?.status);
        const missionId = parseId(req.params.id);

        if (typeof userId !== 'number') {
            res.status(400).json({ error: "ID dell'utente non valido." });
            return;
        }

        if (missionId === null) {
            res.status(400).json({ error: "ID della missione non valido." });
            return;
        }

        if (!parsedStatus.success) {
            res.status(400).json({ error: "Stato della partecipazione non valido." });
            return;
        }

        const newParticipationState = parsedStatus.data;

        if(newParticipationState !== "approved" && newParticipationState !== "rejected") {
            res.status(400).json({ error: "Stato della partecipazione non valido. Deve essere 'accepted' o 'rejected'." });
            return;
        }

        try {
            const participation = await participationService.getSingleParticipation(userId, missionId);
            if (participation === null) {
                res.status(404).json({ error: "Partecipazione non trovata." });
                return;
            }

            if (participation.status !== "pending") {
                res.status(400).json({ error: "La partecipazione non è più in corso e non può essere accettata." });
                return;
            }

            const result = await participationService.updateParticipationStatus(participation, newParticipationState);

            if (!result) {
                res.status(400).json({ error: "Impossibile aggiornare lo stato della partecipazione." });
                return;
            }
            
            res.status(200).json({ message: `Status della partecipazione aggiornata con successo a ${newParticipationState}.` });
        } catch (error) {
            console.error("Errore durante l'accettazione della partecipazione:", error);
            res.status(500).json({ error: "Errore durante l'accettazione della partecipazione." });
        }
    }
}
export default participationController;