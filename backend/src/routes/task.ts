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
 *       - Missions
 *     summary: Restituisce tutti i task di una missione
 *     description: Recupera la lista completa dei task associati alla missione identificata dal suo ID. Richiede autenticazione
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID della missione di cui recuperare i task
 *     responses:
 *       200:
 *         description: Lista dei task della missione recuperata con successo
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Task'
 *       400:
 *         description: ID della missione non valido.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: ID della missione non valido.
 *       401:
 *         description: Non autorizzato (token mancante, non valido o scaduto)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Token mancante.
 *       404:
 *         description: Nessun task trovato per questa missione
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Nessun task trovato per questa missione
 *       500:
 *         description: Errore interno del server
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Errore interno del server
 */
taskRouter.get('/', userAuth.checkAuth, missionMiddlewares.checkMissionIsVisible, missionMiddlewares.checkViewTasksSecretMissions, taskController.getAllTaskByMissionId);

taskRouter.get('/:idTask', userAuth.checkAuth, missionMiddlewares.checkMissionIsVisible, missionMiddlewares.checkViewTasksSecretMissions, taskController.getSingleTaskById);

taskRouter.post('/', userAuth.checkAuth, userAuth.checkIsNotAdmin, userAuth.checkNotBanned, missionMiddlewares.checkMissionOwner, missionMiddlewares.checkMissionHasActiveParticipations, taskController.createTask);

taskRouter.patch('/:idTask', userAuth.checkAuth, userAuth.checkIsNotAdmin, userAuth.checkNotBanned, checkTaskOwner, missionMiddlewares.checkMissionHasActiveParticipations, taskController.updateTask);

taskRouter.delete('/:idTask', userAuth.checkAuth, userAuth.checkIsNotAdmin, userAuth.checkNotBanned, checkTaskOwner, missionMiddlewares.checkMissionHasActiveParticipations, taskController.deleteTask);

export default taskRouter;