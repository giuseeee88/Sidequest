import { Router } from 'express';
import { userAuth } from '../middlewares/userAuth.ts';

const participationRouter: Router = Router();

participationRouter.use('/', userAuth.checkAuth);



export default participationRouter;