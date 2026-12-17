import { Router } from 'express';
import { userAuth } from '../middlewares/userAuth.ts';
import participationController from '../controllers/participationController.ts';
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
 *         - FkUserId
 *         - FkMissionId
 *       properties:
 *         FkUserId:
 *           type: integer
 *           example: 1
 *         FkMissionId:
 *           type: integer
 *           example: 2
 *     ParticipationRequest:
 *       type: object
 *       required:
 *         - missionId
 *       properties:
 *         missionId:
 *           type: integer
 *           example: 2
 */

participationRouter.all('/', participationMethod);

/**
 * @swagger
 * /participations:
 *   get:
 *     tags:
 *       - Participations
 *     summary: Restituisce tutte le partecipazioni dell'utente autenticato
 *     description: Recupera la lista di tutte le partecipazioni alle missioni associate all'utente autenticato tramite il cookie JWT.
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
 *     summary: Registra la partecipazione a una missione
 *     description: Aggiunge l'utente autenticato come partecipante alla missione specificata nel body JSON. Non è consentito partecipare a una missione creata da sé stessi.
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
 *         description: Richiesta non valida (missionId non valido, missione chiusa o creata dall'utente stesso).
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
 *         description: Accesso negato (un amministratore non può partecipare alle missioni).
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

participationRouter.patch('/:id', userAuth.checkAuth, userAuth.checkIsNotAdmin, userAuth.checkNotBanned, checkMissionOwner, participationController.updateUserParticipation);

/**
 * @swagger
 * /participations:
 *   delete:
 *     tags:
 *       - Participations
 *     summary: Elimina una partecipazione a una missione
 *     description: Rimuove la partecipazione dell'utente autenticato dalla missione specificata nel body JSON.
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ParticipationRequest'
 *     responses:
 *       200:
 *         description: Partecipazione eliminata con successo.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Partecipazione eliminata con successo.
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