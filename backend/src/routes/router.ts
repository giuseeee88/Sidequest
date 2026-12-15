import { Router, type Request, type Response } from 'express';
import routerAuthentication from './auth.ts';
import missionRouter from './missions.ts';
import appealRouter from './appeal.ts';
import participationRouter from './participation.ts';
import profileRouter from './profiles.ts';
import mapsRouter from './maps.ts';

const router: Router = Router();

router.use('/auth', routerAuthentication);
router.use('/missions', missionRouter);
router.use('/participations', participationRouter);
router.use('/appeals', appealRouter);
router.use('/profiles', profileRouter);
router.use('/maps', mapsRouter);

router.use('/', (req: Request, res: Response) => {
  res.status(404).json({ message: 'Non esiste alcuna risorsa per l\'URL richiesto' });
});

export default router;