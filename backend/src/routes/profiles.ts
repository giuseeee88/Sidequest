import { Router } from 'express';
import { userAuth } from '../middlewares/userAuth.ts';
import { profileMethod } from '../middlewares/checkMethod.ts';
import profileController from '../controllers/profileController.ts';

const profileRouter: Router = Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     UserProfile:
 *       type: object
 *       required:
 *         - id
 *         - email
 *         - nickname
 *         - isAdmin
 *         - isActive
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         email:
 *           type: string
 *           format: email
 *           example: mario.rossi@sidequest.it
 *         nickname:
 *           type: string
 *           example: mariorossi
 *         isAdmin:
 *           type: boolean
 *           example: false
 *         isActive:
 *           type: boolean
 *           example: true
 *         dataSuspended:
 *           type: string
 *           format: date
 *           nullable: true
 *           example: null
 *     UpdateProfileRequest:
 *       type: object
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *           example: nuovo.mario@sidequest.it
 *         nickname:
 *           type: string
 *           example: mariorossi_new
 *         password:
 *           type: string
 *           format: password
 *           example: NuovaPassword123!
 */

profileRouter.all('/:id', profileMethod);

/**
 * @swagger
 * /profiles/{id}:
 *   get:
 *     tags:
 *       - Profiles
 *     summary: Restituisce il profilo dell'utente autenticato
 *     description: Recupera i dati del profilo dell'utente tramite il suo ID (senza esporre la password). Consentito solo al proprietario dell'account.
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID dell'utente di cui recuperare il profilo
 *     responses:
 *       200:
 *         description: Profilo utente recuperato con successo.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UserProfile'
 *       400:
 *         description: ID utente non valido.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: ID utente non valido.
 *       401:
 *         description: Non autorizzato (token mancante, non valido o scaduto).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Token mancante.
 *       403:
 *         description: Accesso negato (tentativo di accedere al profilo di un altro utente).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Accesso negato. Non puoi accedere alle risorse di un altro utente.
 *       404:
 *         description: Utente non trovato.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Utente non trovato.
 *       500:
 *         description: Errore interno del server.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Errore interno del server.
 */
profileRouter.get('/:id', userAuth.checkAuth, userAuth.checkSelf, profileController.getProfile);

/**
 * @swagger
 * /profiles/{id}:
 *   patch:
 *     tags:
 *       - Profiles
 *     summary: Aggiorna parzialmente il profilo dell'utente autenticato
 *     description: Aggiorna uno o più campi del profilo (email, nickname, password) dell'utente autenticato. Consentito solo al proprietario dell'account.
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID dell'utente di cui aggiornare il profilo
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateProfileRequest'
 *     responses:
 *       200:
 *         description: Profilo utente aggiornato con successo.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UserProfile'
 *       400:
 *         description: ID non valido o nessun campo valido fornito per l'aggiornamento.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Fornisci almeno un campo da aggiornare (email, nickname o password).
 *       401:
 *         description: Non autorizzato (token mancante, non valido o scaduto).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Token mancante.
 *       403:
 *         description: Accesso negato (tentativo di modificare il profilo di un altro utente).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Accesso negato. Non puoi accedere alle risorse di un altro utente.
 *       404:
 *         description: Utente non trovato.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Utente non trovato.
 *       409:
 *         description: Email o nickname già utilizzati da un altro utente.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Email o nickname già utilizzati.
 *       500:
 *         description: Errore interno del server.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Errore interno del server.
 */
profileRouter.patch('/:id', userAuth.checkAuth, userAuth.checkSelf, profileController.patchUserProfile);

export default profileRouter;