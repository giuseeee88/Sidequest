import { Router } from 'express';
import { appealMethod } from '../middlewares/checkMethod.ts';
import * as appealController from '../controllers/appealController.ts';

const appealRouter: Router = Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     Appeal:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         description:
 *           type: string
 *           example: Richiedo la riattivazione del mio account
 *         isApproved:
 *           type: boolean
 *           example: false
 *         FkUserId:
 *           type: integer
 *           example: 1
 */

// Rotte statiche
appealRouter.all('/', appealMethod);

/**
 * @swagger
 * /appeals:
 *   get:
 *     tags:
 *       - Appeals
 *     summary: Restituisce tutti i ricorsi
 *     description: Recupera la lista completa di tutti i ricorsi presenti nel database
 *     responses:
 *       200:
 *         description: Lista dei ricorsi recuperata con successo
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Appeal'
 *       500:
 *         description: Errore interno del server
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Errore interno del server
 */
appealRouter.get('/', appealController.getAllAppeals);

export default appealRouter;