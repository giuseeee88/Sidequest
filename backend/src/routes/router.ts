import { Router, type Request, type Response } from 'express';
import routerAuthentication from './auth.ts';
import missionRouter from './mission.ts';
import appealRouter from './appeal.ts';
import partecipationRouter from './missionParticipation.ts';

const router: Router = Router();

router.use('/auth', routerAuthentication);
router.use('/missions', missionRouter);
router.use('/appeals', appealRouter);
router.use('/participations', partecipationRouter);
router.get('/', (req: Request, res: Response) => {
  res.status(200).json({ message: 'sono il router principale!!!' });
});

export default router;