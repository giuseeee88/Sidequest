import { Router, type Request, type Response } from 'express';
import { authController } from '../controllers/authController.ts';

const routerAuthentication:Router = Router();

/**
 * @swagger
 * /auth/login:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Effettua il login
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 example: mario@esempio.it
 *               password:
 *                 type: string
 *                 example: segreta123
 *     responses:
 *       200:
 *         description: Login effettuato con successo
 *       400:
 *         description: Dati mancanti o non validi
 *       401:
 *         description: Credenziali errate
 */




routerAuthentication.post('/sign-up', authController.signUp);


routerAuthentication.post("/login", authController.login);

routerAuthentication.delete('/login', authController.deleteAccount);

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Effettua il logout
 *     responses:
 *       200:
 *         description: Logout effettuato con successo
 */

routerAuthentication.post('/logout', (req: Request, res: Response) => {
  res.status(200).json({ message: 'Logout' });
});

/**
 * @swagger
 * /auth/register:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Registra un nuovo utente
 *     responses:
 *       200:
 *         description: Registrazione effettuata con successo
 */

routerAuthentication.post('/register', (req: Request, res: Response) => {
  res.status(200).json({ message: 'Register' });
});

export default routerAuthentication;