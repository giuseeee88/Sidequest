import { Request, Response, NextFunction } from 'express';
import * as missionService from "../services/missionService.ts";
import {
  getAllSecretMissionParticipationsToday,
  getAllSelfParticipationsToday,
} from "../services/participationService.ts";

const dailyUserActions = {
  async checkMissions(req: Request, res: Response, next: NextFunction): Promise<void> {
    const userId = res.locals.userId as number;
    const timer = req.body?.timer ?? null;
    const missions = await missionService.getMissionsByUserIdToday(userId);
    if (missions.length >= 10) {
      res.status(400).json({
        message: "Hai raggiunto il limite massimo di 10 missioni totali create in un giorno. Riprova domani.",
      });
      return;
    }
    if (timer !== null)
        return await dailyUserActions.checkSecretMissions(req, res, next);
    
    next();
  },

  async checkSecretMissions(req: Request, res: Response, next: NextFunction): Promise<void> {
    const userId = res.locals.userId as number;
    const missions = await missionService.getMissionsByUserIdToday(userId);
    const secretMissions = missions.filter(mission => mission.timer !== null);
    if (secretMissions.length >= 5) {
      res.status(400).json({
        message: "Hai raggiunto il limite massimo di 5 missioni segrete. Riprova domani.",
      });
      return;
    }
    next();
  },

  async checkParticipations(req: Request, res: Response, next: NextFunction): Promise<void> {
    const userId = res.locals.userId as number;
    const participations = await getAllSelfParticipationsToday(userId);

    if (participations.length >= 20) {
      res.status(400).json({
        message: "Hai raggiunto il limite massimo di 20 partecipazioni in un giorno. Riprova domani.",
      });
      return;
    }

    const missionId = req.body?.missionId ?? null;
    if (missionId !== null) {
      const targetMission = await missionService.getSingleMission(String(missionId));

      if (targetMission && targetMission.timer !== null) { 
        const secretMissions = await getAllSecretMissionParticipationsToday(userId);
        if (secretMissions.length >= 10) {
          res.status(400).json({
            message: "Hai raggiunto il limite massimo di 10 partecipazioni a missioni segrete. Riprova domani.",
          });
          return;
        }
      }
    }

    next();
  }
};

export default dailyUserActions;