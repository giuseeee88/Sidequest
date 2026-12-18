import { Router } from 'express';
import { appealMethod } from '../middlewares/checkMethod.ts';
import { userAuth } from '../middlewares/userAuth.ts';
import * as appealController from '../controllers/appealController.ts';

const appealRouter: Router = Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     Appeal:
 *       type: object
 *       required:
 *         - id
 *         - description
 *         - status
 *         - FkUserId
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         description:
 *           type: string
 *           example: Richiedo la riattivazione del mio account
 *         status:
 *           type: string
 *           enum:
 *             - pending
 *             - approved
 *             - rejected
 *           default: pending
 *           example: pending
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
 *     UpdateAppealStatusRequest:
 *       type: object
 *       required:
 *         - status
 *       properties:
 *         status:
 *           type: string
 *           enum:
 *             - approved
 *             - rejected
 *           example: approved
 */

appealRouter.all('/', appealMethod);

/**
 * @swagger
 * /appeals/owned:
 *   get:
 *     tags:
 *       - Appeals
 *     summary: Restituisce tutti i ricorsi dell'utente autenticato
 *     description: Recupera la lista di tutti i ricorsi inviati dall'utente autenticato (solo utenti non amministratori).
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Lista dei propri ricorsi recuperata con successo.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Appeal'
 *       401:
 *         description: Non autorizzato (token mancante, non valido o scaduto).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Token mancante.
 *       403:
 *         description: Accesso negato (gli amministratori non possono accedere a questo endpoint).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: L'utente è un admin.
 *       500:
 *         description: Errore interno del server.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Errore interno del server.
 */
appealRouter.get('/owned', userAuth.checkAuth, userAuth.checkIsNotAdmin, appealController.getAllOwnedAppeals);

/**
 * @swagger
 * /appeals:
 *   get:
 *     tags:
 *       - Appeals
 *     summary: Restituisce tutti i ricorsi
 *     description: Recupera la lista completa di tutti i ricorsi presenti nel database. Riservato agli amministratori attivi.
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Lista dei ricorsi recuperata con successo.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Appeal'
 *       401:
 *         description: Non autorizzato (token mancante, non valido o scaduto).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Token mancante.
 *       403:
 *         description: Accesso negato (utente bannato o non amministratore).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: L'utente non è un admin.
 *       500:
 *         description: Errore interno del server.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Errore interno del server.
 */
appealRouter.get('/', userAuth.checkAuth, userAuth.checkNotBanned, userAuth.checkIsAdmin, appealController.getAllAppeals);

/**
 * @swagger
 * /appeals:
 *   post:
 *     tags:
 *       - Appeals
 *     summary: Crea un nuovo ricorso
 *     description: Crea un nuovo ricorso di ban (se bannato/sospeso e `FkMissionId` è `null` o omesso) oppure relativo a una missione sospesa o rimossa (`FkMissionId` valorizzato, consentito ad autore o partecipante anche se sospeso). Non consentito agli amministratori.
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
 *         description: Descrizione mancante, FkMissionId non valido, tentativo di inviare un ricorso di ban senza essere bannati oppure utente non coinvolto nella missione.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: La descrizione del ricorso è obbligatoria.
 *       401:
 *         description: Non autorizzato (token mancante, non valido o scaduto).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Token mancante.
 *       403:
 *         description: Accesso negato (riservato agli utenti non amministratori).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: L'utente è un admin.
 *       404:
 *         description: Missione non trovata.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Missione non trovata.
 *       409:
 *         description: Esiste già un ricorso per questa missione o un ricorso di ban per questo utente.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Esiste già un ricorso di ban per questo utente.
 *       500:
 *         description: Errore interno del server.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Errore interno del server.
 */
appealRouter.post('/', userAuth.checkAuth, userAuth.checkIsNotAdmin, appealController.createAppeal);

/**
 * @swagger
 * /appeals/{id}:
 *   patch:
 *     tags:
 *       - Appeals
 *     summary: Aggiorna lo stato di un ricorso
 *     description: Approva o rifiuta un ricorso in stato `pending` tramite il suo ID. Riservato agli amministratori. Se un ricorso di ban (`FkMissionId` null) viene approvato, l'utente viene automaticamente riattivato.
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del ricorso da aggiornare.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateAppealStatusRequest'
 *     responses:
 *       200:
 *         description: Stato del ricorso aggiornato con successo.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Appeal'
 *       400:
 *         description: ID del ricorso non valido, ricorso non più in attesa oppure stato non valido (ammessi `approved` o `rejected`).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Stato del ricorso non valido. Deve essere 'approved' o 'rejected'.
 *       401:
 *         description: Non autorizzato (token mancante, non valido o scaduto).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Token mancante.
 *       403:
 *         description: Accesso negato (riservato agli amministratori).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: L'utente non è un admin.
 *       404:
 *         description: Ricorso non trovato.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Ricorso non trovato.
 *       500:
 *         description: Errore interno del server.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Errore interno del server.
 */
appealRouter.patch('/:id', userAuth.checkAuth, userAuth.checkIsAdmin, appealController.updateAppealStatus);

export default appealRouter;