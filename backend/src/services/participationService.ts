import { Op } from "sequelize";
import { Participation } from "../models/Database.ts";

const participationService = {
    getAllSelfParticipations: async (userId: number) : Promise<Participation[]> => {
        try {
            const participations = await Participation.findAll({
                where: { FkUserId: userId },
            });
            return participations;
        } catch (error) {
            console.error("Errore durante il recupero delle partecipazioni:", error);
            throw new Error("Errore durante il recupero delle partecipazioni.");
        }
    },

    getAllMissionParticipationsToday: async (userId: number) : Promise<Participation[]> => {
         try {
            const participations = await Participation.findAll({
                where: { FkUserId: userId, createdAt: { [Op.gte]: new Date(new Date().setHours(0, 0, 0, 0)) } },
            });
            return participations;
        } catch (error) {
            console.error("Errore durante il recupero delle partecipazioni:", error);
            throw new Error("Errore durante il recupero delle partecipazioni.");
        }
    },
     getAllSecretMissionParticipationsToday: async (userId: number) : Promise<Participation[]> => {
         try {
            const participations = await Participation.findAll({
                where: { FkUserId: userId, createdAt: { [Op.gte]: new Date(new Date().setHours(0, 0, 0, 0)), expiresAt: { [Op.ne]: null } } },
            });
            return participations;
        } catch (error) {
            console.error("Errore durante il recupero delle partecipazioni:", error);
            throw new Error("Errore durante il recupero delle partecipazioni.");
        }
    },
    participateInMission: async (userId: number, missionId: number) : Promise<Participation> => {
        
        try {
            const participation = await Participation.create({
                FkUserId: userId,
                FkMissionId: missionId,
                createdAt: new Date(),
                status: "pending",
            });
            return participation;
        } catch (error) {
            console.error("Errore durante la partecipazione alla missione:", error);
            throw new Error("Errore durante la partecipazione alla missione.");
        }
    },
    deleteParticipation: async (userId: number, missionId: number) : Promise<boolean> => {
        try {
            const participation = await Participation.findOne({
                where: {
                    FkUserId: userId,
                    FkMissionId: missionId,
                },
            });
            if (!participation) {
                return false;
            }
            if(participation.status === "pending") 
            {
                await participation.update({status: "abbandoned"});
                return true;
            }
            return false;
        } catch (error) {
            console.error("Errore durante l'eliminazione della partecipazione:", error);
            throw new Error("Errore durante l'eliminazione della partecipazione.");
        }
    },
    checkIfAlreadyParticipated: async (userId: number, missionId: number) : Promise<boolean> => {
        try {
            const existing = await Participation.findOne({
                where: { FkUserId: userId, FkMissionId: missionId },
            });
            return existing !== null;
        } catch (error) {
            throw new Error("Errore durante il controllo della partecipazione.");
        }
    },
    getAllSelfParticipationsToday: async (userId: number) : Promise<Participation[]> => {
     const now = new Date();
     const startOfUtcDay = new Date(Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate(),
        0, 0, 0, 0
    ));
    const startOfNextUtcDay = new Date(startOfUtcDay.getTime() + 24 * 60 * 60 * 1000);
    return await Participation.findAll({
        where: {
            FkUserId: userId,
            createdAt: { [Op.gte]: startOfUtcDay, [Op.lt]: startOfNextUtcDay },
            status: { [Op.ne]: "abbandoned" }
            }
        });
    }
};  


export default participationService; 