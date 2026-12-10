import { Router } from 'express';
import checkAuth from '../middlewares/userAuth.ts';
import { missionsMethod, missionsIdMethod } from '../middlewares/checkMethod.ts';
import * as missionController from '../controllers/missionsController.ts';

const missionsRouter: Router = Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     Mission:
 *       type: object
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
 */

// Rotte statiche
missionsRouter.all('/', missionsMethod);

/**
 * @swagger
 * /missions:
 *   get:
 *     tags:
 *       - Missions
 *     summary: Restituisce tutte le missioni
 *     description: Recupera la lista completa di tutte le missioni.
 *     responses:
 *       200:
 *         description: Lista delle missioni recuperata con successo!
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Mission'
 *       500:
 *         description: Errore interno del server.
 */
missionsRouter.get('/', missionController.getAllMissionsController);

/**
 * @swagger
 * /missions:
 *   post:
 *     tags:
 *       - Missions
 *     summary: Crea una nuova missione
 *     description: Crea una nuova missione specificando nome e descrizione nel body JSON.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - description
 *             properties:
 *               name:
 *                 type: string
 *                 example: Esplora la foresta
 *               description:
 *                 type: string
 *                 example: Trova il tempio nascosto nella foresta
 *     responses:
 *       201:
 *         description: Missione creata con successo!
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Mission'
 *       400:
 *         description: Dati non validi.
 *       401:
 *         description: Non autorizzato.
 *       500:
 *         description: Errore interno del server.
 */
missionsRouter.post('/', checkAuth, missionController.createMissionController);

// Rotte parametriche
missionsRouter.all('/:id', missionsIdMethod);

/**
 * @swagger
 * /missions/{id}:
 *   get:
 *     tags:
 *       - Missions
 *     summary: Restituisce una missione specifica
 *     description: Recupera una singola missione tramite il suo ID.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID della missione da recuperare
 *     responses:
 *       200:
 *         description: Missione recuperata con successo!
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Mission'
 *       404:
 *         description: Missione non trovata.
 *       500:
 *         description: Errore interno del server.
 */
missionsRouter.get('/:id', missionController.getSingleMissionController);

/**
 * @swagger
 * /missions/{id}:
 *   patch:
 *     tags:
 *       - Missions
 *     summary: Aggiorna una missione esistente
 *     description: Aggiorna parzialmente una missione esistente (almeno uno tra name e description).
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
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: Nuovo nome missione
 *               description:
 *                 type: string
 *                 example: Nuova descrizione missione
 *     responses:
 *       200:
 *         description: Missione aggiornata con successo!
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Mission'
 *       400:
 *         description: Dati non validi.
 *       401:
 *         description: Non autorizzato.
 *       404:
 *         description: Missione non trovata.
 *       500:
 *         description: Errore interno del server.
 */
missionsRouter.patch('/:id', checkAuth, missionController.patchMissionController);

/**
 * @swagger
 * /missions/{id}:
 *   delete:
 *     tags:
 *       - Missions
 *     summary: Elimina una missione esistente
 *     description: Elimina una missione tramite il suo ID.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID della missione da eliminare
 *     responses:
 *       200:
 *         description: Missione eliminata con successo!
 *       401:
 *         description: Non autorizzato.
 *       404:
 *         description: Missione non trovata.
 *       500:
 *         description: Errore interno del server.
 */
missionsRouter.delete('/:id', checkAuth, missionController.deleteMissionController);

/**
 * @swagger
 * /missions/{id}:
 *   put:
 *     tags:
 *       - Missions
 *     summary: Aggiorna completamente una missione esistente (non consentito)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID della missione
 *     responses:
 *       405:
 *         description: Metodo non consentito.
 */

export default missionsRouter;