import { Router } from 'express';
import { userAuth } from '../middlewares/userAuth.ts';
import * as participationController from '../controllers/participationController.ts';
import { checkParticipation } from '../middlewares/checkParticipation.ts';
import { participationMethod } from '../middlewares/checkMethod.ts';
import { checkMissionOwner } from '../middlewares/checkMission.ts';
import dailyUserActions from '../middlewares/dailyUserActions.ts';

const participationRouter: Router = Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     Participation:
 *       type: object
 *       required:
 *         - idParticipation
 *         - FkUserId
 *         - FkMissionId
 *         - status
 *         - createdAt
 *       properties:
 *         idParticipation:
 *           type: integer
 *           example: 1
 *         FkUserId:
 *           type: integer
 *           example: 1
 *         FkMissionId:
 *           type: integer
 *           example: 2
 *         status:
 *           type: string
 *           enum:
 *             - pending
 *             - approved
 *             - rejected
 *             - abbandoned
 *             - expired
 *           default: pending
 *           example: pending
 *         createdAt:
 *           type: string
 *           format: date-time
 *           example: "2026-12-17T17:00:00.000Z"
 *         expiresAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           example: null
 *         remainingTime:
 *           type: object
 *           nullable: true
 *           description: Tempo rimanente calcolato lato server per le missioni a tempo (null per missioni ordinarie).
 *           properties:
 *             days:
 *               type: integer
 *               example: 0
 *             hours:
 *               type: integer
 *               example: 1
 *             minutes:
 *               type: integer
 *               example: 25
 *             seconds:
 *               type: integer
 *               example: 30
 *             totalSeconds:
 *               type: integer
 *               example: 5130
 *             isExpired:
 *               type: boolean
 *               example: false
 *         serverNow:
 *           type: string
 *           format: date-time
 *           description: Timestamp corrente del server per sincronizzare il timer sul client.
 *           example: "2026-12-17T17:05:00.000Z"
 *     ParticipationRequest:
 *       type: object
 *       required:
 *         - missionId
 *       properties:
 *         missionId:
 *           type: integer
 *           example: 2
 *     UpdateParticipationStatusRequest:
 *       type: object
 *       required:
 *         - participantId
 *         - status
 *       properties:
 *         participantId:
 *           type: integer
 *           description: ID dell'utente partecipante di cui si sta valutando la partecipazione.
 *           example: 3
 *         status:
 *           type: string
 *           enum:
 *             - approved
 *             - rejected
 *           example: approved
 */

participationRouter.all('/', participationMethod);

/**
 * @swagger
 * /participations:
 *   get:
 *     tags:
 *       - Participations
 *     summary: Restituisce tutte le partecipazioni dell'utente autenticato
 *     description: Recupera la lista di tutte le partecipazioni alle missioni associate all'utente autenticato tramite il cookie JWT, includendo `remainingTime` e `serverNow`.
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Lista delle partecipazioni recuperata con successo.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Participation'
 *       401:
 *         description: Non autorizzato (token mancante, non valido o scaduto).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Token mancante.
 *       403:
 *         description: Accesso negato (gli amministratori non possono accedere alle partecipazioni).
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
 *               error: Errore durante il recupero delle partecipazioni.
 */
participationRouter.get('/', userAuth.checkAuth, userAuth.checkIsNotAdmin, participationController.getAllSelfParticipations);

/**
 * @swagger
 * /participations:
 *   post:
 *     tags:
 *       - Participations
 *     summary: Crea una nuova partecipazione a una missione
 *     description: Registra l'utente autenticato come partecipante alla missione specificata nel body JSON. Non è consentito partecipare a una propria missione, superare i limiti giornalieri o agire con account bannato/amministratore.
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ParticipationRequest'
 *     responses:
 *       201:
 *         description: Partecipazione creata con successo.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Participation'
 *       400:
 *         description: Richiesta non valida (missionId non valido, missione chiusa, creata dall'utente stesso o limite giornaliero raggiunto).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Non puoi partecipare alla tua missione.
 *       401:
 *         description: Non autorizzato (token mancante, non valido o scaduto).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Token mancante.
 *       403:
 *         description: Accesso negato (utente amministratore oppure account bannato/sospeso).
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
 *         description: L'utente ha già partecipato a questa missione.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Hai già partecipato a questa missione.
 *       500:
 *         description: Errore interno del server.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Errore durante la partecipazione alla missione.
 */
participationRouter.post('/', userAuth.checkAuth, userAuth.checkIsNotAdmin, userAuth.checkNotBanned, checkParticipation.checkValidParticipation, dailyUserActions.checkParticipations, participationController.participateInMission);

/**
 * @swagger
 * /participations/{id}:
 *   patch:
 *     tags:
 *       - Participations
 *     summary: Aggiorna lo stato di una partecipazione
 *     description: Approva (`approved`) o rifiuta (`rejected`) la partecipazione in stato `pending` (e non scaduta) dell'utente `participantId` relativa alla missione identificata da `id`. Riservato all'autore della missione (non amministratore e non bannato).
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID della missione associata alla partecipazione da aggiornare.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateParticipationStatusRequest'
 *     responses:
 *       200:
 *         description: Stato della partecipazione aggiornato con successo.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Status della partecipazione aggiornata con successo a approved.
 *       400:
 *         description: ID non valido, stato non valido oppure partecipazione non più in stato pending.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Stato della partecipazione non valido.
 *       401:
 *         description: Non autorizzato (token mancante, non valido o scaduto).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Token mancante.
 *       403:
 *         description: Accesso negato (utente amministratore, account bannato/sospeso oppure non autore della missione).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Non sei l'autore di questa missione
 *       404:
 *         description: Missione o partecipazione non trovata.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Partecipazione non trovata.
 *       500:
 *         description: Errore interno del server.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Errore durante l'accettazione della partecipazione.
 */
participationRouter.patch('/:id', userAuth.checkAuth, userAuth.checkIsNotAdmin, userAuth.checkNotBanned, checkMissionOwner, participationController.updateUserParticipation);

/**
 * @swagger
 * /participations/{id}:
 *   delete:
 *     tags:
 *       - Participations
 *     summary: Abbandona una partecipazione a una missione
 *     description: Imposta come abbandonata (o scaduta se il timer è terminato) la partecipazione in stato `pending` dell'utente autenticato per la missione identificata da `id`.
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID della missione da cui rimuovere la partecipazione.
 *     responses:
 *       200:
 *         description: Partecipazione eliminata con successo.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Partecipazione eliminata con successo.
 *       400:
 *         description: ID della missione non valido, missione a tempo già scaduta oppure partecipazione non più in corso.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: La partecipazione non è più in corso e non può essere abbandonata.
 *       401:
 *         description: Non autorizzato (token mancante, non valido o scaduto).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Token mancante.
 *       403:
 *         description: Accesso negato (utente amministratore oppure account bannato/sospeso).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: L'utente è un admin.
 *       404:
 *         description: Partecipazione non trovata.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Partecipazione non trovata.
 *       500:
 *         description: Errore interno del server.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Errore durante l'eliminazione della partecipazione.
 */
participationRouter.delete('/:id', userAuth.checkAuth, userAuth.checkIsNotAdmin, userAuth.checkNotBanned, participationController.deleteParticipation);

export default participationRouter;