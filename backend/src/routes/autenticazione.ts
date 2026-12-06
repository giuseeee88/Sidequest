import { Router, type Request, type Response } from 'express';
const router = Router();

/**
 * @swagger
 * /autenticazioni:
 *   get:
 *     description: Restituisce l'autenticazione
 *     responses:
 *       200:
 *         description: Lista delle missioni recuperata con successo!!!
 */

router.get('/', (req: Request, res: Response) => {
  res.status(200).json({ message: 'Autenticazione OK' });
});

export default router;