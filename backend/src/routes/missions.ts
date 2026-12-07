import { Router, type Request, type Response } from 'express';

const missionsRouter = Router();

/**
 * @swagger
 * /missioni:
 *   get:
 *     description: Restituisce tutte le missioni
 *     responses:
 *       200:
 *         description: Lista delle missioni recuperata con successo!!!
 */

missionsRouter.get('/missions', (req: Request, res: Response) => {
  res.status(200).json({ message: 'Lista delle missioni recuperata con successo!!!' });
});

export default missionsRouter;