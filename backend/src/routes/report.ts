import { Router } from 'express';
import reportController from '../controllers/reportController.ts';

const reportRouter: Router = Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     Report:
 *       type: object
 *       required:
 *         - id
 *         - reason
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         FkMissionId:
 *           type: integer
 *           nullable: true
 *           example: 2
 *         fkUserIdReporter:
 *           type: integer
 *           nullable: true
 *           example: 1
 *         fkUserIdReported:
 *           type: integer
 *           nullable: true
 *           example: 3
 *         reason:
 *           type: string
 *           maxLength: 255
 *           example: Contenuto inappropriato nella descrizione della missione.
 *     CreateReportRequest:
 *       type: object
 *       required:
 *         - reason
 *       properties:
 *         FkMissionId:
 *           type: integer
 *           nullable: true
 *           example: 2
 *           description: ID della missione segnalata (null se la segnalazione riguarda solo un utente).
 *         fkUserIdReported:
 *           type: integer
 *           nullable: true
 *           example: 3
 *           description: ID dell'utente segnalato (null se la segnalazione riguarda solo una missione).
 *         reason:
 *           type: string
 *           maxLength: 255
 *           example: Contenuto inappropriato nella descrizione della missione.
 */

/**
 * @swagger
 * /reports:
 *   post:
 *     tags:
 *       - Reports
 *     summary: Crea una nuova segnalazione
 *     description: Invia una segnalazione relativa a una missione o a un utente specificando la motivazione nel body JSON.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateReportRequest'
 *     responses:
 *       200:
 *         description: Segnalazione creata con successo.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Report created successfully
 *       400:
 *         description: Dati della segnalazione non validi.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Dati non validi.
 *       500:
 *         description: Errore interno del server.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Errore interno del server.
 */
reportRouter.post('/', reportController.createReport);

export default reportRouter;
