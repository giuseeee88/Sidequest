import express from 'express';
import {type Request, type Response, Router} from 'express';
import reportController from '../controllers/reportController.ts';
const reportRouter = Router();

reportRouter.post('/',  reportController.createReport);


export default reportRouter;