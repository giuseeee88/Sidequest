import { Router } from 'express';
import * as authController from '../controllers/authController.ts';
import * as checkMethod from '../middlewares/checkMethod.ts';
import { userAuth } from '../middlewares/userAuth.ts';
import { authRateLimiter } from "../middlewares/rateLimiterAuth.ts";

const routerAuthentication: Router = Router();

/**
 * @swagger
 * components:
 *   securitySchemes:
 *     cookieAuth:
 *       type: apiKey
 *       in: cookie
 *       name: access_token
 *   schemas:
 *     User:
 *       type: object
 *       required:
 *         - id
 *         - email
 *         - nickname
 *         - password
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
 *         password:
 *           type: string
 *           format: password
 *           example: Password123!
 *         isAdmin:
 *           type: boolean
 *           default: false
 *           example: false
 *         lastAccess:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           default: null
 *           example: "2026-12-17T17:00:00.000Z"
 *         dataSuspended:
 *           type: string
 *           format: date
 *           nullable: true
 *           default: null
 *           example: null
 *         isBanned:
 *           type: boolean
 *           default: false
 *           example: false
 *     AuthCredentials:
 *       type: object
 *       required:
 *         - email
 *         - password
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *           example: mario.rossi@sidequest.it
 *         password:
 *           type: string
 *           format: password
 *           minLength: 8
 *           example: Password123!
 *     SignUpRequest:
 *       type: object
 *       required:
 *         - email
 *         - nickname
 *         - password
 *         - termsAccepted
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *           example: mario.rossi@sidequest.it
 *         nickname:
 *           type: string
 *           example: mariorossi
 *         password:
 *           type: string
 *           format: password
 *           minLength: 8
 *           example: Password123!
 *         termsAccepted:
 *           type: boolean
 *           enum:
 *             - true
 *           description: Accettazione obbligatoria dei termini d'uso.
 *           example: true
 *     RequestPasswordResetRequest:
 *       type: object
 *       required:
 *         - email
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *           example: mario.rossi@sidequest.it
 *     ResetPasswordRequest:
 *       type: object
 *       required:
 *         - token
 *         - newPassword
 *       properties:
 *         token:
 *           type: string
 *           example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *         newPassword:
 *           type: string
 *           format: password
 *           minLength: 8
 *           example: NuovaPassword123!
 *     MessageResponse:
 *       type: object
 *       required:
 *         - message
 *       properties:
 *         message:
 *           type: string
 *     ErrorResponse:
 *       type: object
 *       required:
 *         - error
 *       properties:
 *         error:
 *           type: string
 */

routerAuthentication.all('/', checkMethod.authAllMethod);
routerAuthentication.all('/users', checkMethod.userMethod);
routerAuthentication.all('/login', checkMethod.authLoginMethod);
routerAuthentication.all('/logout', checkMethod.authLogoutMethod);
routerAuthentication.all('/sign-up', checkMethod.authSignUpMethod);
routerAuthentication.all('/password-resets', checkMethod.authPasswordResetsMethod);
routerAuthentication.all('/password', checkMethod.authPasswordMethod);

/**
 * @swagger
 * /auth/users:
 *   get:
 *     tags:
 *       - Auth
 *     summary: Restituisce tutti gli utenti registrati
 *     description: Recupera la lista completa di tutti gli utenti presenti nel database (senza esporre le password). Riservato agli amministratori attivi.
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Lista degli utenti recuperata con successo.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/UserProfile'
 *       401:
 *         description: Non autorizzato (token mancante, non valido o scaduto).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Token mancante.
 *       403:
 *         description: Accesso negato (utente bannato/sospeso oppure non amministratore).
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
routerAuthentication.get('/users', userAuth.checkAuth, userAuth.checkNotBanned, userAuth.checkIsAdmin, authController.getAllUsers);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Effettua il login
 *     description: Verifica le credenziali (email e password) e imposta il cookie HttpOnly `access_token` contenente il JWT valido per 24 ore.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AuthCredentials'
 *     responses:
 *       200:
 *         description: Login effettuato con successo.
 *         headers:
 *           Set-Cookie:
 *             description: Cookie HttpOnly `access_token` contenente il JWT di autenticazione.
 *             schema:
 *               type: string
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Login effettuato con successo.
 *       400:
 *         description: Email e password sono obbligatorie.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Email e password sono obbligatorie.
 *       401:
 *         description: Credenziali non valide.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Credenziali non valide.
 *       429:
 *         description: Troppe richieste.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Troppe richieste, riprova più tardi.
 *       500:
 *         description: Errore interno del server.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Errore interno del server.
 */
routerAuthentication.post('/login', authRateLimiter, authController.login);

/**
 * @swagger
 * /auth/sign-up:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Registra un nuovo utente
 *     description: Crea un nuovo account utente nel database usando email, nickname e password (più eventuali campi opzionali).
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SignUpRequest'
 *     responses:
 *       201:
 *         description: Utente registrato con successo.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Utente registrato con successo.
 *       400:
 *         description: Dati mancanti/non validi oppure email o nickname già utilizzati.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Email o nickname già utilizzati.
 *       429:
 *         description: Troppe richieste.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Troppe richieste, riprova più tardi.
 *       500:
 *         description: Errore interno del server.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Errore interno del server.
 */
routerAuthentication.post('/sign-up', authRateLimiter, authController.signUp);

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Effettua il logout
 *     description: Cancella il cookie HttpOnly `access_token` terminando la sessione autenticata dell'utente.
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Logout effettuato con successo.
 *         headers:
 *           Set-Cookie:
 *             description: Rimozione del cookie HttpOnly `access_token`.
 *             schema:
 *               type: string
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Logout effettuato con successo.
 *       401:
 *         description: Token mancante, non valido o scaduto.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Token mancante.
 *       429:
 *         description: Troppe richieste.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Troppe richieste, riprova più tardi.
 *       500:
 *         description: Errore interno del server.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Errore interno del server.
 */
routerAuthentication.post('/logout', userAuth.checkAuth, authRateLimiter, authController.logout);

/**
 * @swagger
 * /auth/password-resets:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Richiede il recupero password via email
 *     description: Genera un token JWT stateless valido 15 minuti (automaticamente invalidato al cambio password) e invia un'email con il link di reset.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RequestPasswordResetRequest'
 *     responses:
 *       202:
 *         description: Richiesta accettata (risposta identica anche se l'email non è registrata).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Se l'email è registrata, riceverai le istruzioni per reimpostare la password.
 *       400:
 *         description: Email non valida.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Email non valida.
 *       429:
 *         description: Troppe richieste.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Troppe richieste, riprova più tardi.
 *       500:
 *         description: Errore interno del server.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Errore interno del server.
 */
routerAuthentication.post('/password-resets', authRateLimiter, authController.requestPasswordReset);

/**
 * @swagger
 * /auth/password:
 *   patch:
 *     tags:
 *       - Auth
 *     summary: Reimposta la password usando il token di reset
 *     description: Verifica il token JWT stateless ricevuto via email e aggiorna la password dell'utente invalidando automaticamente il token.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ResetPasswordRequest'
 *     responses:
 *       200:
 *         description: Password aggiornata con successo.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Password aggiornata con successo.
 *       400:
 *         description: Dati non validi oppure token non valido o scaduto.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Token non valido o scaduto.
 *       429:
 *         description: Troppe richieste.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Troppe richieste, riprova più tardi.
 *       500:
 *         description: Errore interno del server.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Errore interno del server.
 */
routerAuthentication.patch('/password', authRateLimiter, authController.resetPassword);

routerAuthentication.all('/:id', checkMethod.authIdMethod);

/**
 * @swagger
 * /auth/{id}:
 *   delete:
 *     tags:
 *       - Auth
 *     summary: Elimina un account utente
 *     description: Verifica l'autenticazione e le credenziali (email e password) nel body JSON, anonimizza/oscura le missioni create dall'utente preservando le partecipazioni altrui ed elimina l'account. Consentito anche ad account sospesi/bannati.
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID dell'utente da eliminare
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AuthCredentials'
 *     responses:
 *       200:
 *         description: Utente eliminato con successo.
 *         headers:
 *           Set-Cookie:
 *             description: Rimozione del cookie HttpOnly `access_token`.
 *             schema:
 *               type: string
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Utente eliminato con successo.
 *       400:
 *         description: ID non valido o email e password mancanti.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Email e password sono obbligatorie.
 *       401:
 *         description: Token mancante/non valido oppure credenziali errate.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Credenziali non valide.
 *       403:
 *         description: Accesso negato (tentativo di eliminare l'account di un altro utente).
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
 *       429:
 *         description: Troppe richieste.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Troppe richieste, riprova più tardi.
 *       500:
 *         description: Errore interno del server.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Errore interno del server.
 */
routerAuthentication.delete('/:id', userAuth.checkAuth, userAuth.checkSelf, authRateLimiter, authController.deleteAccount);


export default routerAuthentication;