import { Router, type Request, type Response } from 'express';
const routerAuthentication = Router();

/**
 * @swagger
 * /auth/login:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Effettua il login
 *     responses:
 *       200:
 *         description: Login effettuato con successo
 */

routerAuthentication.post('/login', (req: Request, res: Response) => {
  res.status(200).json({ message: 'Login' });
});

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