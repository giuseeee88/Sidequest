import { Router } from 'express';
import { authController } from '../controllers/authController.ts';
import * as checkMethod from '../middlewares/checkMethod.ts';
import { checkAuth } from '../middlewares/userAuth.ts';
import {routerLimiterAuth} from "../middlewares/rateLimiterAuth.ts";
const routerAuthentication: Router = Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     AuthCredentials:
 *       type: object
 *       required:
 *         - email
 *         - password
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *           example: mario@esempio.it
 *         password:
 *           type: string
 *           format: password
 *           example: segreta123
 *     SignUpRequest:
 *       type: object
 *       required:
 *         - email
 *         - nickname
 *         - password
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
 *           example: Password123!
 *         isAdmin:
 *           type: boolean
 *           default: false
 *           example: false
 *         isActive:
 *           type: boolean
 *           default: true
 *           example: true
 *         dataSuspended:
 *           type: string
 *           format: date
 *           nullable: true
 *           default: null
 *           example: null
 *     MessageResponse:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         error:
 *           type: string
 */

routerAuthentication.all('/', checkMethod.authMethod);
routerAuthentication.all('/login', checkMethod.authLoginMethod);
routerAuthentication.all('/logout', checkMethod.authLogoutMethod);
routerAuthentication.all('/sign-up', checkMethod.authSignUpMethod);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Effettua il login
 *     description: Verifica le credenziali (email e password) e imposta un cookie HttpOnly contenente il token JWT valido per 24 ore.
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
 *             description: Cookie HttpOnly `token` contenente il JWT di autenticazione.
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
 *       500:
 *         description: Errore interno del server.
 */
routerAuthentication.post('/login', routerLimiterAuth, authController.login);

/**
 * @swagger
 * /auth/sign-up:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Registra un nuovo utente
 *     description: Crea un nuovo account utente nel database usando email, password e opzionalmente isAdmin (default false).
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
 *         description: Email già utilizzata.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Email già utilizzata.
 *       500:
 *         description: Errore interno del server.
 */
routerAuthentication.post('/sign-up', routerLimiterAuth, authController.signUp);

routerAuthentication.all('/:id', checkMethod.authIdMethod);



/**
 * @swagger
 * /auth/{id}:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Effettua il logout
 *     description: Cancella il cookie HttpOnly `token` effettuando il logout dell'utente.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID dell'utente
 *     responses:
 *       200:
 *         description: Logout effettuato con successo.
 *         headers:
 *           Set-Cookie:
 *             description: Rimozione del JWT token salvato nel cookie durante la login.
 *             schema:
 *               type: string
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Logout effettuato con successo.
 */
routerAuthentication.post('/:id', checkAuth, routerLimiterAuth, authController.logout);

/**
 * @swagger
 * /auth/{id}:
 *   delete:
 *     tags:
 *       - Auth
 *     summary: Elimina un account utente
 *     description: Verifica le credenziali (email e password) nel body JSON e, se valide, elimina l'account corrispondente.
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
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               message: Utente eliminato con successo.
 *       401:
 *         description: Credenziali non valide.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Credenziali non valide.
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
 */
routerAuthentication.delete('/:id', checkAuth, routerLimiterAuth, authController.deleteAccount);

export default routerAuthentication;