import { Router } from 'express';
import { appealMethod } from '../middlewares/checkMethod.ts';
import { userAuth } from '../middlewares/userAuth.ts';
import * as appealController from '../controllers/appealController.ts';

const appealRouter: Router = Router();

// Rotte statiche
/**
 * @swagger
 * components:
 *   schemas:
 *     Appeal:
 *       type: object
 *       required:
 *         - id
 *         - description
 *         - isApproved
 *         - FkUserId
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
 *         FkMissionId:
 *           type: integer
 *           nullable: true
 *           example: null
 *     CreateAppealRequest:
 *       type: object
 *       required:
 *         - description
 *       properties:
 *         description:
 *           type: string
 *           example: Richiedo la riattivazione del mio account
 *         FkMissionId:
 *           type: integer
 *           nullable: true
 *           default: null
 *           example: null
 *           description: ID della missione oggetto del ricorso (null o omesso per un ricorso di ban)
 */
appealRouter.all('/', appealMethod);

/**
 * @swagger
 * /appeal:
 *   get:
 *     tags:
 *       - Appeal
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



appealRouter.get('/owned', userAuth.checkAuth, userAuth.checkIsNotAdmin, appealController.getAllOwnedAppeals);
appealRouter.get('/', userAuth.checkAuth, userAuth.checkNotBanned, userAuth.checkIsAdmin, appealController.getAllAppeals);


/**
 * @swagger
 * /appeal:
 *   post:
 *     tags:
 *       - Appeal
 *     summary: Crea un nuovo ricorso
 *     description: Crea un nuovo ricorso per l'utente autenticato. Gli amministratori non possono creare ricorsi e ogni utente può avere al massimo un ricorso.
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateAppealRequest'
 *     responses:
 *       201:
 *         description: Ricorso creato con successo.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Appeal'
 *       400:
 *         description: Descrizione mancante o non valida
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: La descrizione del ricorso è obbligatoria
 *       401:
 *         description: Non autorizzato (token mancante, non valido o scaduto)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Token mancante.
 *       403:
 *         description: Accesso negato (un amministratore non può creare un ricorso)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Accesso negato. Un amministratore non può creare un ricorso
 *       409:
 *         description: L'utente ha già un ricorso attivo
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Esiste già un ricorso per questo utente
 *       500:
 *         description: Errore interno del server
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Errore interno del server
 */
appealRouter.post('/', userAuth.checkAuth, userAuth.checkIsNotAdmin, appealController.createAppeal);



appealRouter.patch('/:id', userAuth.checkAuth, userAuth.checkNotBanned, userAuth.checkIsAdmin, appealController.updateAppealStatus);

export default appealRouter;