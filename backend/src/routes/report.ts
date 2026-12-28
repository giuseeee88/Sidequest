import { Router } from 'express';
import * as reportController from '../controllers/reportController.ts';
import { userAuth } from '../middlewares/userAuth.ts';
import { checkReportOwnerOrAdmin } from '../middlewares/checkReport.ts';
import { reportMethod, reportIdMethod } from '../middlewares/checkMethod.ts';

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
 *         - status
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
 *         status:
 *           type: string
 *           enum:
 *             - pending
 *             - accepted
 *             - rejected
 *           default: pending
 *           example: pending
 *         decisionReason:
 *           type: string
 *           nullable: true
 *           default: null
 *           example: null
 *     CreateReportRequest:
 *       type: object
 *       required:
 *         - reason
 *       description: È obbligatorio specificare almeno uno tra `FkMissionId` e `fkUserIdReported`.
 *       properties:
 *         FkMissionId:
 *           type: integer
 *           nullable: true
 *           default: null
 *           example: 2
 *           description: ID della missione segnalata (null o omesso se la segnalazione riguarda solo un utente).
 *         fkUserIdReported:
 *           type: integer
 *           nullable: true
 *           default: null
 *           example: 3
 *           description: ID dell'utente segnalato (null o omesso se la segnalazione riguarda solo una missione).
 *         reason:
 *           type: string
 *           minLength: 1
 *           maxLength: 255
 *           example: Contenuto inappropriato nella descrizione della missione.
 *     AdminReportDecisionRequest:
 *       type: object
 *       required:
 *         - decision
 *         - decisionReason
 *       properties:
 *         decision:
 *           type: string
 *           enum:
 *             - approve
 *             - reject
 *           example: approve
 *         decisionReason:
 *           type: string
 *           minLength: 1
 *           maxLength: 500
 *           example: Violazione confermata delle linee guida della community.
 *         missionAction:
 *           type: string
 *           enum:
 *             - suspend
 *             - remove
 *           default: suspend
 *           description: Azione da applicare alla missione segnalata in caso di approvazione (`suspend` o `remove`).
 *           example: suspend
 *         banUser:
 *           type: boolean
 *           default: false
 *           description: Se true e il report riguarda un utente, applica un ban permanente invece di una sospensione temporanea di 7 giorni.
 *           example: false
 *     ReportListResponse:
 *       type: object
 *       required:
 *         - reports
 *       properties:
 *         reports:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/Report'
 *     SingleReportResponse:
 *       type: object
 *       required:
 *         - report
 *       properties:
 *         report:
 *           $ref: '#/components/schemas/Report'
 *     AdminReportDecisionResponse:
 *       type: object
 *       required:
 *         - message
 *         - report
 *       properties:
 *         message:
 *           type: string
 *           example: Report approvato e azioni intraprese.
 *         report:
 *           $ref: '#/components/schemas/Report'
 */

reportRouter.all('/', reportMethod);
reportRouter.all('/:id', reportIdMethod);

reportRouter.use(userAuth.checkAuth);

/**
 * @swagger
 * /reports:
 *   get:
 *     tags:
 *       - Reports
 *     summary: Restituisce i report visibili all'utente autenticato
 *     description: Se l'utente è un amministratore restituisce tutti i report presenti nel database; altrimenti restituisce solo i report inviati dall'utente autenticato.
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Lista dei report recuperata con successo.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ReportListResponse'
 *       401:
 *         description: Non autorizzato (token mancante, non valido o scaduto).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Token mancante.
 *       404:
 *         description: Nessun report trovato.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Non possiedi alcun report
 *       500:
 *         description: Errore interno del server.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Errore interno del server.
 */
reportRouter.get('/', reportController.getReports);

/**
 * @swagger
 * /reports:
 *   post:
 *     tags:
 *       - Reports
 *     summary: Crea una nuova segnalazione
 *     description: Invia una segnalazione relativa a una missione visibile (non propria) e/o a un utente non amministratore (non sé stesso). Non consentito ad amministratori o utenti bannati/sospesi.
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateReportRequest'
 *     responses:
 *       201:
 *         description: Segnalazione creata con successo.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Report'
 *       400:
 *         description: Dati non validi, missione non visibile o tentativo di segnalare sé stessi o una propria missione.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Devi specificare almeno una missione (FkMissionId) o un utente (fkUserIdReported) da segnalare.
 *       401:
 *         description: Non autorizzato (token mancante, non valido o scaduto).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Token mancante.
 *       403:
 *         description: Accesso negato (utente amministratore, account bannato/sospeso oppure tentativo di segnalare un amministratore).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Non puoi segnalare un amministratore.
 *       404:
 *         description: Missione o utente segnalato non trovato.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Missione non trovata.
 *       500:
 *         description: Errore interno del server.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Errore interno del server.
 */
reportRouter.post('/', userAuth.checkIsNotAdmin, userAuth.checkNotBanned, reportController.createReport);

/**
 * @swagger
 * /reports/{id}:
 *   get:
 *     tags:
 *       - Reports
 *     summary: Restituisce un singolo report
 *     description: Recupera il dettaglio di un report tramite il suo ID. Accessibile solo all'autore della segnalazione o agli amministratori.
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del report da recuperare.
 *     responses:
 *       200:
 *         description: Report recuperato con successo.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SingleReportResponse'
 *       400:
 *         description: ID del report non valido.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: ID del report non valido.
 *       401:
 *         description: Non autorizzato (token mancante, non valido o scaduto).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Token mancante.
 *       403:
 *         description: Accesso negato (non sei né l'autore del report né un amministratore).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Non hai i permessi necessari per accedere a questo report.
 *       404:
 *         description: Report non trovato.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Report non trovato.
 *       500:
 *         description: Errore interno del server.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Errore interno del server.
 */
reportRouter.get('/:id', checkReportOwnerOrAdmin, reportController.getReport);

/**
 * @swagger
 * /reports/{id}:
 *   patch:
 *     tags:
 *       - Reports
 *     summary: Gestisce un report (approvazione o rifiuto motivato)
 *     description: Consente a un amministratore di approvare (`approve`) o respingere (`reject`) un report in stato `pending` specificando una motivazione obbligatoria (`decisionReason`) ed eventuali azioni di moderazione su missione o utente.
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del report da gestire.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AdminReportDecisionRequest'
 *     responses:
 *       200:
 *         description: Decisione sul report registrata con successo.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AdminReportDecisionResponse'
 *       400:
 *         description: ID non valido, report già gestito oppure decisione/motivazione non valida.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Il report è già stato gestito.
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
 *         description: Report non trovato.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Report non trovato.
 *       500:
 *         description: Errore interno del server.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Errore interno del server.
 */
reportRouter.patch('/:id', userAuth.checkIsAdmin, checkReportOwnerOrAdmin, reportController.adminReport);

export default reportRouter;
