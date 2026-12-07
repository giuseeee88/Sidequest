import { Router, type Request, type Response } from 'express';
import missionsRouter from './missions.ts';
import routerAuthentication from './auth.ts';
import { missionsMethod, missionsIdMethod } from '../middlewares/checkMethod.ts';
const router: Router = Router();


router.use('/auth', routerAuthentication);
router.use('/missions', missionsRouter);

router.get('/', (req: Request, res: Response) => {
  res.status(200).json({ message: 'sono il router principale!!!' });
});

export default router;