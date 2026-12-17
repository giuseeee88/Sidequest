import { Router } from 'express';
import { userAuth } from '../middlewares/userAuth.ts';
import { taskIdMethod } from '../middlewares/checkMethod.ts';
import * as taskController from '../controllers/taskController.ts';
import * as missionMiddlewares from '../middlewares/checkMission.ts';
import { checkTaskOwner } from '../middlewares/checkTask.ts';

const taskRouter: Router = Router({ mergeParams: true });

taskRouter.use('/', taskIdMethod);

/**
 * @swagger
 * /missions/{id}/tasks:
 *   get:
 *     tags:
 *       - Tasks
 *     summary: Restituisce tutti i task di una missione
 *     description: Recupera la lista completa dei task associati alla missione identificata da `id`. Accessibile pubblicamente per le missioni ordinarie visibili; per le missioni segrete a tempo o non visibili richiede autenticazione come partecipante, autore o amministratore.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID della missione di cui recuperare i task.
 *     responses:
 *       200:
 *         description: Lista dei task della missione recuperata con successo.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Task'
 *       400:
 *         description: ID della missione non valido oppure missione non visibile.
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
 *         description: Accesso negato (missione non visibile oppure missione segreta a tempo senza partecipazione).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Non sei autorizzato a visualizzare i task di una missione a tempo senza partecipare.
 *       404:
 *         description: Missione non trovata oppure nessun task trovato per questa missione.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Nessun task trovato per questa missione.
 *       500:
 *         description: Errore interno del server.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Errore interno del server.
 */
taskRouter.get('/', userAuth.optionalAuth, missionMiddlewares.checkViewTasksSecretMissions, taskController.getAllTaskByMissionId);

/**
 * @swagger
 * /missions/{id}/tasks/{idTask}:
 *   get:
 *     tags:
 *       - Tasks
 *     summary: Restituisce un singolo task di una missione
 *     description: Recupera il task identificato da `idTask` appartenente alla missione `id`. Accessibile pubblicamente per le missioni ordinarie visibili; per le missioni segrete a tempo o non visibili richiede autenticazione come partecipante, autore o amministratore.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID della missione.
 *       - in: path
 *         name: idTask
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del task da recuperare.
 *     responses:
 *       200:
 *         description: Task recuperato con successo.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Task'
 *       400:
 *         description: Parametri ID non validi oppure il task non appartiene alla missione specificata.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Il task non appartiene alla missione specificata.
 *       401:
 *         description: Non autorizzato (token mancante, non valido o scaduto).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Token mancante.
 *       403:
 *         description: Accesso negato (missione non visibile oppure missione segreta a tempo senza partecipazione).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Devi partecipare alla missione segreta a tempo per visualizzarne gli obiettivi.
 *       404:
 *         description: Missione o task non trovato.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Task non trovato.
 *       500:
 *         description: Errore interno del server.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Errore interno del server.
 */
taskRouter.get('/:idTask', userAuth.optionalAuth, missionMiddlewares.checkViewTasksSecretMissions, taskController.getSingleTaskById);

/**
 * @swagger
 * /missions/{id}/tasks:
 *   post:
 *     tags:
 *       - Tasks
 *     summary: Aggiunge un nuovo task a una missione
 *     description: Crea un nuovo task associato alla missione `id`. Riservato all'autore della missione (non amministratore e non bannato), purché la missione non abbia partecipazioni attive.
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID della missione a cui aggiungere il task.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateTaskRequest'
 *     responses:
 *       201:
 *         description: Task creato con successo.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Task'
 *       400:
 *         description: ID missione o descrizione non validi, oppure la missione ha partecipazioni attive.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: La descrizione del task è obbligatoria.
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
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Missione non trovata
 *       500:
 *         description: Errore interno del server.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Errore interno del server.
 */
taskRouter.post('/', userAuth.checkAuth, userAuth.checkIsNotAdmin, userAuth.checkNotBanned, missionMiddlewares.checkMissionOwner, missionMiddlewares.checkMissionHasActiveParticipations, taskController.createTask);

/**
 * @swagger
 * /missions/{id}/tasks/{idTask}:
 *   patch:
 *     tags:
 *       - Tasks
 *     summary: Aggiorna un task esistente
 *     description: Aggiorna la descrizione del task `idTask` appartenente alla missione `id`. Riservato all'autore della missione (non amministratore e non bannato), purché la missione non abbia partecipazioni attive.
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID della missione.
 *       - in: path
 *         name: idTask
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del task da aggiornare.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateTaskRequest'
 *     responses:
 *       200:
 *         description: Task aggiornato con successo.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Task'
 *       400:
 *         description: ID o dati non validi, oppure la missione ha partecipazioni attive.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Dati del task non validi.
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
 *               error: Non sei l'autore di questa missione e quindi non puoi modificare questo task.
 *       404:
 *         description: Missione o task non trovato.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Task non trovato per questa missione.
 *       500:
 *         description: Errore interno del server.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Errore interno del server.
 */
taskRouter.patch('/:idTask', userAuth.checkAuth, userAuth.checkIsNotAdmin, userAuth.checkNotBanned, checkTaskOwner, missionMiddlewares.checkMissionHasActiveParticipations, taskController.updateTask);

/**
 * @swagger
 * /missions/{id}/tasks/{idTask}:
 *   delete:
 *     tags:
 *       - Tasks
 *     summary: Elimina un task esistente
 *     description: Elimina il task `idTask` appartenente alla missione `id` (non è consentito eliminare l'ultimo task rimasto della missione). Riservato all'autore della missione, purché non abbia partecipazioni attive.
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID della missione.
 *       - in: path
 *         name: idTask
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del task da eliminare.
 *     responses:
 *       200:
 *         description: Task eliminato con successo.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Task eliminato con successo.
 *       400:
 *         description: ID non valido oppure la missione ha partecipazioni attive.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: ID del task non valido.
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
 *               error: Non sei l'autore di questa missione e quindi non puoi modificare questo task.
 *       404:
 *         description: Missione o task non trovato (oppure ultimo task rimasto nella missione).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Task non trovato.
 *       500:
 *         description: Errore interno del server.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Errore interno del server.
 */
taskRouter.delete('/:idTask', userAuth.checkAuth, userAuth.checkIsNotAdmin, userAuth.checkNotBanned, checkTaskOwner, missionMiddlewares.checkMissionHasActiveParticipations, taskController.deleteTask);

export default taskRouter;
