import { Router, type Request, type Response } from 'express';
import routerAuthentication from './auth.ts';
import missionRouter from './mission.ts';
import appealRouter from './appeal.ts';
import participationRouter from './participation.ts';

const router: Router = Router();

router.use('/auth', routerAuthentication);
router.use('/missions', missionRouter);
router.use('/participations', participationRouter);
router.use('/appeals', appealRouter);
router.get('/', (req: Request, res: Response) => {
  res.status(200).json({ message: 'sono il router principale!!!' });
});

export default router;