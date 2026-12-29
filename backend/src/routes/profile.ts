import { Router } from 'express';
import { userAuth } from '../middlewares/userAuth.ts';
import { profileMethod, profileSuspensionMethod } from '../middlewares/checkMethod.ts';
import * as profileController from '../controllers/profileController.ts';

const profileRouter: Router = Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     PublicProfile:
 *       type: object
 *       required:
 *         - id
 *         - nickname
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         nickname:
 *           type: string
 *           example: mariorossi
 *     OwnerProfile:
 *       type: object
 *       required:
 *         - id
 *         - nickname
 *         - email
 *         - isBanned
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         nickname:
 *           type: string
 *           example: mariorossi
 *         email:
 *           type: string
 *           format: email
 *           example: mario.rossi@sidequest.it
 *         dataSuspended:
 *           type: string
 *           format: date
 *           nullable: true
 *           example: null
 *         isBanned:
 *           type: boolean
 *           default: false
 *           example: false
 *     UserProfile:
 *       type: object
 *       required:
 *         - id
 *         - email
 *         - nickname
 *         - isAdmin
 *         - isBanned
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
 *         lastAccess:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           example: "2026-12-17T17:00:00.000Z"
 *         dataSuspended:
 *           type: string
 *           format: date
 *           nullable: true
 *           example: null
 *         isBanned:
 *           type: boolean
 *           default: false
 *           example: false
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
 *           minLength: 8
 *           example: NuovaPassword123!
 *     UpdateSuspensionRequest:
 *       type: object
 *       required:
 *         - userId
 *         - dataSuspended
 *       properties:
 *         userId:
 *           type: integer
 *           example: 2
 *           description: ID dell'utente da sospendere o sbannare.
 *         dataSuspended:
 *           type: string
 *           nullable: true
 *           example: "2026-12-20"
 *           description: Data di fine sospensione (YYYY-MM-DD oppure DD-MM-YYYY, successiva a oggi), "ban" per ban permanente (isBanned = true), oppure null per rimuovere sospensione e ban.
 */

profileRouter.all('/suspension', profileSuspensionMethod);

/**
 * @swagger
 * /profiles/suspension:
 *   patch:
 *     tags:
 *       - Profiles
 *     summary: Sospende, banna permanentemente o riattiva un utente
 *     description: Imposta una sospensione temporanea (`YYYY-MM-DD` o `DD-MM-YYYY`), applica un ban permanente (`"ban"` -> `isBanned = true`, `dataSuspended = null`) oppure riattiva l'utente (`null` -> `isBanned = false`, `dataSuspended = null`). Riservato agli amministratori.
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateSuspensionRequest'
 *     responses:
 *       200:
 *         description: Stato di sospensione dell'utente aggiornato con successo.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UserProfile'
 *       400:
 *         description: ID utente non valido o data di sospensione non valida/non futura.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: La data di fine sospensione deve essere successiva a oggi (oppure null per sbannare).
 *       401:
 *         description: Non autorizzato (token mancante, non valido o scaduto).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Token mancante.
 *       403:
 *         description: Accesso negato (utente non amministratore oppure tentativo di sospendere un amministratore).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Non puoi sospendere un amministratore.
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
profileRouter.patch('/suspension', userAuth.checkAuth, userAuth.checkIsAdmin, profileController.handleBanUser);

profileRouter.all('/:id', profileMethod);

/**
 * @swagger
 * /profiles/{id}:
 *   get:
 *     tags:
 *       - Profiles
 *     summary: Restituisce il profilo di un utente
 *     description: Recupera i dati del profilo tramite ID filtrati in base al ruolo di chi richiede (profilo pubblico per altri utenti, profilo completo personale per il proprietario, profilo con campi di moderazione per gli amministratori).
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID dell'utente di cui recuperare il profilo.
 *     responses:
 *       200:
 *         description: Profilo utente recuperato con successo.
 *         content:
 *           application/json:
 *             schema:
 *               oneOf:
 *                 - $ref: '#/components/schemas/PublicProfile'
 *                 - $ref: '#/components/schemas/OwnerProfile'
 *                 - $ref: '#/components/schemas/UserProfile'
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
profileRouter.get('/:id', userAuth.checkAuth, profileController.getProfile);

/**
 * @swagger
 * /profiles/{id}:
 *   patch:
 *     tags:
 *       - Profiles
 *     summary: Aggiorna parzialmente il profilo dell'utente autenticato
 *     description: Aggiorna uno o più campi del profilo (`email`, `nickname`, `password`) dell'utente autenticato. Consentito solo al proprietario dell'account non bannato/sospeso.
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID dell'utente di cui aggiornare il profilo.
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
 *         description: Accesso negato (account bannato/sospeso oppure tentativo di modificare il profilo di un altro utente).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Non puoi accedere al profilo di un altro utente.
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
profileRouter.patch('/:id', userAuth.checkAuth, userAuth.checkNotBanned, userAuth.checkSelf, profileController.patchUserProfile);

export default profileRouter;