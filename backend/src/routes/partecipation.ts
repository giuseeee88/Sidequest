import { Router } from 'express';
import { userAuth } from '../middlewares/userAuth.ts';

const partecipationRouter: Router = Router();

partecipationRouter.use('/', userAuth.checkAuth);


partecipationRouter.get('/', )

export default partecipationRouter;