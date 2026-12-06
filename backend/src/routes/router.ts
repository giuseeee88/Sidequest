import { Router, type Request, type Response } from 'express';
import missioniRouter from './missioni.ts';
import autenticazioneRouter from './autenticazione.ts';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  res.status(200).json({ message: 'sono il router principale!!!' });
});

router.use('/missioni', missioniRouter);
router.use('/autenticazione', autenticazioneRouter);

export default router;