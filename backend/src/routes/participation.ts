import { Router } from 'express';
import { userAuth } from '../middlewares/userAuth.ts';
import participationController from '../controllers/participationController.ts';
const participationRouter: Router = Router();

participationRouter.use('/', userAuth.checkAuth);

participationRouter.get('/', participationController.getAllSelfParticipations);

participationRouter.post('/', participationController.participateInMission);

participationRouter.delete('/', participationController.deleteParticipation);


export default participationRouter;