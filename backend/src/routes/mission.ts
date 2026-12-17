    import { Router } from 'express';
    import { userAuth } from '../middlewares/userAuth.ts';
    import { missionMethod, missionIdMethod } from '../middlewares/checkMethod.ts';
    import { checkMissionHasActiveParticipations, checkMissionOwner } from '../middlewares/checkMission.ts';
    import * as missionController from '../controllers/missionController.ts';
    import dailyUserActions from '../middlewares/dailyUserActions.ts';
    import taskRouter from './task.ts';

    const missionRouter: Router = Router();

    /**
     * @swagger
     * components:
     *   schemas:
     *     Mission:
     *       type: object
     *       required:
     *         - id
     *         - name
     *         - description
     *         - isVisible
     *         - FkUserId
     *       properties:
     *         id:
     *           type: integer
     *           example: 1
     *         name:
     *           type: string
     *           example: Esplora la foresta
     *         description:
     *           type: string
     *           example: Trova il tempio nascosto nella foresta
     *         isVisible:
     *           type: boolean
     *           default: true
     *           example: true
     *         timer:
     *           type: integer
     *           nullable: true
     *           description: Durata in secondi a disposizione per completare la missione dopo la partecipazione (min 60, max 2592000)
     *           example: 10800
     *         FkUserId:
     *           type: integer
     *           example: 1
     *     Task:
     *       type: object
     *       required:
     *         - id
     *         - description
     *         - FkMissionId
     *       properties:
     *         id:
     *           type: integer
     *           example: 1
     *         description:
     *           type: string
     *           example: Raggiungi l'ingresso nord del parco
     *         FkMissionId:
     *           type: integer
     *           example: 1
     *     CreateTaskRequest:
     *       type: object
     *       required:
     *         - description
     *       properties:
     *         description:
     *           type: string
     *           example: Raggiungi l'ingresso nord del parco
     *     CreateMissionRequest:
     *       type: object
     *       required:
     *         - name
     *         - description
     *         - tasks
     *       properties:
     *         name:
     *           type: string
     *           example: Esplora la foresta
     *         description:
     *           type: string
     *           example: Trova il tempio nascosto nella foresta
     *         tasks:
     *           type: array
     *           minItems: 1
     *           items:
     *             $ref: '#/components/schemas/CreateTaskRequest'
     *         timer:
     *           type: integer
     *           nullable: true
     *           description: Durata in secondi (opzionale, tra 60 e 2592000)
     *           example: 10800
     *     UpdateMissionRequest:
     *       type: object
     *       properties:
     *         name:
     *           type: string
     *           example: Nuovo nome missione
     *         description:
     *           type: string
     *           example: Nuova descrizione missione
     */

    missionRouter.all('/', missionMethod);

    /**
     * @swagger
     * /missions:
     *   get:
     *     tags:
     *       - Missions
     *     summary: Restituisce tutte le missioni
     *     description: Recupera la lista completa di tutte le missioni
     *     responses:
     *       200:
     *         description: Lista delle missioni recuperata con successo
     *         content:
     *           application/json:
     *             schema:
     *               type: array
     *               items:
     *                 $ref: '#/components/schemas/Mission'
     *       500:
     *         description: Errore interno del server
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ErrorResponse'
     *             example:
     *               error: Errore interno del server
     */
    missionRouter.get('/', missionController.getAllMissionsController);

    /**
     * @swagger
     * /missions:
     *   post:
     *     tags:
     *       - Missions
     *     summary: Crea una nuova missione
     *     description: Crea una nuova missione specificando nome, descrizione e ID dell'utente creatore nel body JSON
     *     security:
     *       - cookieAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/CreateMissionRequest'
     *     responses:
     *       201:
     *         description: Missione creata con successo
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/Mission'
     *       400:
     *         description: Dati non validi.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/MessageResponse'
     *             example:
     *               message: Dati non validi.
     *       401:
     *         description: Non autorizzato (token mancante, non valido o scaduto)
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/MessageResponse'
     *             example:
     *               message: Token mancante.
     *       403:
     *         description: Accesso negato (account bannato/sospeso oppure utente amministratore)
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/MessageResponse'
     *             example:
     *               message: L'utente è un admin.
     *       500:
     *         description: Errore interno del server
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ErrorResponse'
     *             example:
     *               error: Errore interno del server
     */
    missionRouter.post('/', userAuth.checkAuth, userAuth.checkNotBanned, userAuth.checkIsNotAdmin, dailyUserActions.checkMissions, missionController.createMissionController);

    missionRouter.all('/:id', missionIdMethod);

    /**
     * @swagger
     * /missions/{id}:
     *   get:
     *     tags:
     *       - Missions
     *     summary: Restituisce una missione specifica
     *     description: Recupera una singola missione tramite il suo ID
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: integer
     *         description: ID della missione da recuperare
     *     responses:
     *       200:
     *         description: Missione recuperata con successo
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/Mission'
     *       404:
     *         description: Missione non trovata.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/MessageResponse'
     *             example:
     *               message: Missione non trovata
     *       500:
     *         description: Errore interno del server
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ErrorResponse'
     *             example:
     *               error: Errore interno del server
     */
    missionRouter.get('/:id', missionController.getSingleMissionController);

    /**
     * @swagger
     * /missions/{id}/visibility:
     *   patch:
     *     tags:
     *       - Missions
     *     summary: Inverti la visibilità di una missione
     *     description: Inverti il campo `isVisible` di una missione esistente tramite il suo ID. Riservato agli amministratori.
     *     security:
     *       - cookieAuth: []
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: integer
     *         description: ID della missione di cui cambiare la visibilità
     *     responses:
     *       200:
     *         description: Visibilità della missione aggiornata con successo.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/Mission'
     *       400:
     *         description: ID della missione non valido.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ErrorResponse'
     *             example:
     *               error: ID della missione non valido.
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
     *         description: Missione non trovata.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/MessageResponse'
     *             example:
     *               message: Missione non trovata.
     *       500:
     *         description: Errore interno del server.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ErrorResponse'
     *             example:
     *               error: Errore interno del server.
     */
    missionRouter.patch('/:id/visibility', userAuth.checkAuth, userAuth.checkIsAdmin, missionController.updateMissionVisibilityController);

    /**
     * @swagger
     * /missions/{id}:
     *   patch:
     *     tags:
     *       - Missions
     *     summary: Aggiorna parzialmente una missione esistente
     *     description: Aggiorna parzialmente una missione esistente tramite il suo ID (almeno uno tra name e description). Non consentito agli amministratori.
     *     security:
     *       - cookieAuth: []
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: integer
     *         description: ID della missione da aggiornare
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/UpdateMissionRequest'
     *     responses:
     *       200:
     *         description: Missione aggiornata con successo
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/Mission'
     *       400:
     *         description: Dati non validi.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/MessageResponse'
     *             example:
     *               message: Dati non validi
     *       401:
     *         description: Non autorizzato (token mancante, non valido o scaduto)
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/MessageResponse'
     *             example:
     *               message: Token mancante
     *       403:
     *         description: Accesso negato (account bannato/sospeso oppure utente amministratore)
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
     *               $ref: '#/components/schemas/MessageResponse'
     *             example:
     *               message: Missione non trovata
     *       500:
     *         description: Errore interno del server
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ErrorResponse'
     *             example:
     *               error: Errore interno del server
     */
    missionRouter.patch('/:id', userAuth.checkAuth, userAuth.checkIsNotAdmin, userAuth.checkNotBanned, checkMissionOwner, checkMissionHasActiveParticipations, missionController.patchMissionController);

    /**
     * @swagger
     * /missions/{id}:
     *   delete:
     *     tags:
     *       - Missions
     *     summary: Elimina una missione esistente
     *     description: Elimina una missione tramite il suo ID
     *     security:
     *       - cookieAuth: []
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: integer
     *         description: ID della missione da eliminare
     *     responses:
     *       200:
     *         description: Missione eliminata con successo
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/MessageResponse'
     *             example:
     *               message: Missione con ID 1 eliminata con successo!
     *       401:
     *         description: Non autorizzato (token mancante, non valido o scaduto)
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/MessageResponse'
     *             example:
     *               message: Token mancante
     *       403:
     *         description: Accesso negato (account bannato o temporaneamente sospeso)
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/MessageResponse'
     *             example:
     *               message: Mi dispiace, l'account è stato bannato permanentemente.
     *       404:
     *         description: Missione non trovata
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/MessageResponse'
     *             example:
     *               message: Missione non trovata
     *       500:
     *         description: Errore interno del server
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ErrorResponse'
     *             example:
     *               error: Errore interno del server
     */
    missionRouter.delete('/:id', userAuth.checkAuth, userAuth.checkIsNotAdmin, userAuth.checkNotBanned, checkMissionHasActiveParticipations, checkMissionOwner, missionController.deleteMissionController);

    missionRouter.use('/:id/tasks', taskRouter);

    export default missionRouter;