import { Router } from 'express';
import { appealMethod } from '../middlewares/checkMethod.ts'
import * as appealController from '../controllers/appealController.ts';

const appealRouter: Router = Router();

//Rotte statiche
appealRouter.all('/', appealMethod);

appealRouter.get('/', appealController.getAllAppeals);

export default appealRouter;