import { Router } from 'express';
import { userAuth } from '../middlewares/userAuth.ts';
import { missionMethod, missionIdMethod, missionGetOnlyMethod } from '../middlewares/checkMethod.ts';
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
 *         - status
 *         - category
 *         - createdAt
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
 *         preconditions:
 *           type: string
 *           nullable: true
 *           default: null
 *           example: Scarpe da trekking consigliate
 *         location:
 *           type: string
 *           nullable: true
 *           default: null
 *           example: Parco Regionale della Mandria, Torino
 *         lat:
 *           type: number
 *           format: double
 *           minimum: -90
 *           maximum: 90
 *           nullable: true
 *           default: null
 *           example: 45.1456
 *         lng:
 *           type: number
 *           format: double
 *           minimum: -180
 *           maximum: 180
 *           nullable: true
 *           default: null
 *           example: 7.6012
 *         isVisible:
 *           type: boolean
 *           default: true
 *           example: true
 *         status:
 *           type: string
 *           enum:
 *             - active
 *             - suspended
 *             - removed
 *             - deleted_by_author
 *           default: active
 *           example: active
 *         moderationReason:
 *           type: string
 *           nullable: true
 *           default: null
 *           description: Eventuale motivazione dell'ultima decisione di moderazione.
 *           example: null
 *         timer:
 *           type: integer
 *           nullable: true
 *           minimum: 60
 *           maximum: 2592000
 *           description: Durata in secondi a disposizione per completare la missione dopo la partecipazione (min 60, max 2592000; null per missioni ordinarie).
 *           example: 10800
 *         category:
 *           type: string
 *           enum:
 *             - exploration
 *             - riddle
 *             - cultural_activity
 *             - photography
 *             - creative_challenge
 *             - other
 *           default: other
 *           example: exploration
 *         createdAt:
 *           type: string
 *           format: date-time
 *           example: "2026-12-17T17:00:00.000Z"
 *         FkUserId:
 *           type: integer
 *           nullable: true
 *           description: ID dell'autore (null se l'autore ha eliminato il proprio account).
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
 *     UpdateTaskRequest:
 *       type: object
 *       required:
 *         - description
 *       properties:
 *         description:
 *           type: string
 *           example: Nuova descrizione del task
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
 *           minimum: 60
 *           maximum: 2592000
 *           description: Durata in secondi (opzionale, tra 60 e 2592000; null o omesso per missioni ordinarie).
 *           example: 10800
 *         preconditions:
 *           type: string
 *           nullable: true
 *           example: Scarpe da trekking consigliate
 *         location:
 *           type: string
 *           nullable: true
 *           example: Parco Regionale della Mandria, Torino
 *         lat:
 *           type: number
 *           format: double
 *           minimum: -90
 *           maximum: 90
 *           nullable: true
 *           example: 45.1456
 *         lng:
 *           type: number
 *           format: double
 *           minimum: -180
 *           maximum: 180
 *           nullable: true
 *           example: 7.6012
 *         category:
 *           type: string
 *           enum:
 *             - exploration
 *             - riddle
 *             - cultural_activity
 *             - photography
 *             - creative_challenge
 *             - other
 *           default: other
 *           example: exploration
 *     UpdateMissionRequest:
 *       type: object
 *       description: Fornire almeno uno dei campi opzionali da aggiornare.
 *       properties:
 *         name:
 *           type: string
 *           example: Nuovo nome missione
 *         description:
 *           type: string
 *           example: Nuova descrizione missione
 *         timer:
 *           type: integer
 *           nullable: true
 *           minimum: 60
 *           maximum: 2592000
 *           example: 7200
 *         preconditions:
 *           type: string
 *           nullable: true
 *           example: Torcia consigliata
 *         location:
 *           type: string
 *           nullable: true
 *           example: Piazza Castello, Torino
 *         lat:
 *           type: number
 *           format: double
 *           minimum: -90
 *           maximum: 90
 *           nullable: true
 *           example: 45.070312
 *         lng:
 *           type: number
 *           format: double
 *           minimum: -180
 *           maximum: 180
 *           nullable: true
 *           example: 7.6868565
 *         category:
 *           type: string
 *           enum:
 *             - exploration
 *             - riddle
 *             - cultural_activity
 *             - photography
 *             - creative_challenge
 *             - other
 *           example: exploration
 *     ModerateMissionRequest:
 *       type: object
 *       required:
 *         - status
 *         - moderationReason
 *       properties:
 *         status:
 *           type: string
 *           enum:
 *             - active
 *             - suspended
 *             - removed
 *           description: Nuovo stato di moderazione della missione (`active`, `suspended` oppure `removed`).
 *           example: suspended
 *         moderationReason:
 *           type: string
 *           minLength: 1
 *           maxLength: 500
 *           description: Motivazione obbligatoria della decisione di moderazione.
 *           example: Contenuto non conforme alle linee guida della piattaforma.
 */

missionRouter.all('/', missionMethod);

/**
 * @swagger
 * /missions:
 *   get:
 *     tags:
 *       - Missions
 *     summary: Restituisce tutte le missioni visibili
 *     description: Recupera la lista delle missioni visibili con filtri opzionali per parola chiave (`q`), categoria (`category`) e tipologia (`type`).
 *     parameters:
 *       - in: query
 *         name: q
 *         required: false
 *         schema:
 *           type: string
 *         description: Parola chiave da cercare nel nome e nella descrizione della missione (case-insensitive).
 *       - in: query
 *         name: category
 *         required: false
 *         schema:
 *           type: string
 *           enum:
 *             - exploration
 *             - riddle
 *             - cultural_activity
 *             - photography
 *             - creative_challenge
 *             - other
 *         description: Filtra le missioni per categoria.
 *       - in: query
 *         name: type
 *         required: false
 *         schema:
 *           type: string
 *           enum:
 *             - ordinary
 *             - timed
 *         description: Filtra tra missioni ordinarie (`ordinary`) o segrete a tempo (`timed`).
 *     responses:
 *       200:
 *         description: Lista delle missioni recuperata con successo.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Mission'
 *       400:
 *         description: Parametri di ricerca non validi.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Parametri di ricerca non validi.
 *       500:
 *         description: Errore interno del server.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Errore interno del server.
 */
missionRouter.get('/', missionController.getAllMissionsController);

/**
 * @swagger
 * /missions:
 *   post:
 *     tags:
 *       - Missions
 *     summary: Crea una nuova missione
 *     description: Crea una nuova missione con i relativi task per l'utente autenticato tramite cookie JWT. Non consentito agli amministratori o utenti bannati/sospesi; soggetto ai limiti giornalieri.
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
 *         description: Missione creata con successo.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Mission'
 *       400:
 *         description: Dati della missione non validi oppure limite giornaliero raggiunto.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: I dati della missione non sono validi.
 *       401:
 *         description: Non autorizzato (token mancante, non valido o scaduto).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Token mancante.
 *       403:
 *         description: Accesso negato (account bannato/sospeso oppure utente amministratore).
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
missionRouter.post('/', userAuth.checkAuth, userAuth.checkNotBanned, userAuth.checkIsNotAdmin, dailyUserActions.checkMissions, missionController.createMissionController);

missionRouter.all('/owned', missionGetOnlyMethod);

/**
 * @swagger
 * /missions/owned:
 *   get:
 *     tags:
 *       - Missions
 *     summary: Restituisce le missioni create dall'utente autenticato
 *     description: Recupera la lista di tutte le missioni create dall'utente autenticato (incluse quelle non visibili o sospese). Non consentito agli amministratori.
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Lista delle proprie missioni recuperata con successo.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Mission'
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
missionRouter.get('/owned', userAuth.checkAuth, userAuth.checkIsNotAdmin, missionController.getOwnedMissionsController);

missionRouter.all('/admin', missionGetOnlyMethod);

/**
 * @swagger
 * /missions/admin:
 *   get:
 *     tags:
 *       - Missions
 *     summary: Restituisce tutte le missioni per la moderazione (Admin)
 *     description: Recupera tutte le missioni presenti nel database (anche oscurate, sospese o rimosse) con filtri opzionali per parola chiave (`q`), categoria (`category`), tipologia (`type`) e stato (`status`). Riservato agli amministratori.
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         required: false
 *         schema:
 *           type: string
 *         description: Parola chiave da cercare nel nome e nella descrizione della missione (case-insensitive).
 *       - in: query
 *         name: category
 *         required: false
 *         schema:
 *           type: string
 *           enum:
 *             - exploration
 *             - riddle
 *             - cultural_activity
 *             - photography
 *             - creative_challenge
 *             - other
 *         description: Filtra le missioni per categoria.
 *       - in: query
 *         name: type
 *         required: false
 *         schema:
 *           type: string
 *           enum:
 *             - ordinary
 *             - timed
 *         description: Filtra tra missioni ordinarie (`ordinary`) o segrete a tempo (`timed`).
 *       - in: query
 *         name: status
 *         required: false
 *         schema:
 *           type: string
 *           enum:
 *             - active
 *             - suspended
 *             - removed
 *             - deleted_by_author
 *         description: Filtra le missioni per stato di moderazione.
 *     responses:
 *       200:
 *         description: Lista completa delle missioni recuperata con successo.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Mission'
 *       400:
 *         description: Parametri di ricerca non validi.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Parametri di ricerca non validi.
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
 *       500:
 *         description: Errore interno del server.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Errore interno del server.
 */
missionRouter.get('/admin', userAuth.checkAuth, userAuth.checkIsAdmin, missionController.getAllMissionsAdminController);

missionRouter.all('/:id', missionIdMethod);

/**
 * @swagger
 * /missions/{id}:
 *   get:
 *     tags:
 *       - Missions
 *     summary: Restituisce una missione specifica
 *     description: Recupera una singola missione tramite il suo ID. Le missioni non visibili sono accessibili solo al loro autore o agli amministratori (se autenticati tramite cookie JWT).
 *     security:
 *       - {}
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID della missione da recuperare.
 *     responses:
 *       200:
 *         description: Missione recuperata con successo.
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
 *       404:
 *         description: Missione non trovata (o non visibile per l'utente corrente).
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
missionRouter.get('/:id', userAuth.optionalAuth, missionController.getSingleMissionController);

/**
 * @swagger
 * /missions/{id}/visibility:
 *   patch:
 *     tags:
 *       - Missions
 *     summary: Modera lo stato e la visibilità di una missione
 *     description: Consente a un amministratore di impostare lo stato di una missione (`active`, `suspended` o `removed`) con una motivazione obbligatoria (`moderationReason`).
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID della missione da moderare.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ModerateMissionRequest'
 *     responses:
 *       200:
 *         description: Stato e visibilità della missione aggiornati con successo.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Mission'
 *       400:
 *         description: ID non valido, dati di moderazione non validi oppure missione già eliminata o rimossa definitivamente.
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
 *     description: Aggiorna uno o più campi di una missione esistente (`name`, `description`, `timer`, `preconditions`, `location`, `lat`, `lng`, `category`) tramite il suo ID. Riservato all'autore della missione, purché non abbia partecipazioni attive.
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID della missione da aggiornare.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateMissionRequest'
 *     responses:
 *       200:
 *         description: Missione aggiornata con successo.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Mission'
 *       400:
 *         description: ID o dati non validi, oppure la missione ha partecipazioni attive.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Dati non validi.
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
missionRouter.patch('/:id', userAuth.checkAuth, userAuth.checkIsNotAdmin, userAuth.checkNotBanned, checkMissionOwner, checkMissionHasActiveParticipations, missionController.patchMissionController);

/**
 * @swagger
 * /missions/{id}:
 *   delete:
 *     tags:
 *       - Missions
 *     summary: Elimina una missione esistente
 *     description: Effettua la soft-delete di una missione tramite il suo ID (`status = deleted_by_author`, `isVisible = false`). Riservato all'autore della missione, purché non abbia partecipazioni attive.
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID della missione da eliminare.
 *     responses:
 *       200:
 *         description: Missione eliminata con successo.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Missione con ID 1 eliminata con successo!
 *       400:
 *         description: ID della missione non valido oppure la missione ha partecipazioni attive.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: La missione ha partecipazioni e non può essere eliminata.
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
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Mi dispiace, l'account è stato bannato permanentemente.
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
missionRouter.delete('/:id', userAuth.checkAuth, userAuth.checkIsNotAdmin, userAuth.checkNotBanned, checkMissionHasActiveParticipations, checkMissionOwner, missionController.deleteMissionController);

missionRouter.use('/:id/tasks', taskRouter);

export default missionRouter;
