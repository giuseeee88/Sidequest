import { Router, type Request, type Response } from 'express';
import checkAuth from '../middlewares/userAuth.ts';
import { missionsMethod, missionsIdMethod } from '../middlewares/checkMethod.ts';
import { Mission } from '../models/Mission.ts';

//todo! assolutamente delegare la creazione poi ai controller per maggiore coesione e meno coupling
const missionsRouter: Router = Router();
/**
 * @swagger
 * /missions:
 *   get:
 *     description: Restituisce tutte le missioni
 *     responses:
 *       200:
 *         description: Lista delle missioni recuperata con successo!
 *       500:
 *         description: Errore interno del server.
 */
missionsRouter.all('/', missionsMethod);
missionsRouter.all('/:id', missionsIdMethod);


missionsRouter.get('/', async (req: Request, res: Response) => {
  const missions = await Mission.findAll();
  res.status(200).json(missions);
});
/**
 * @swagger
 * /missions/:id:
 *   get:
 *     description: Restituisce una missione specifica
 *     responses:
 *       200:
 *         description: Missione recuperata con successo!
 *       404:
 *         description: Missione non trovata.
 *       500:
 *         description: Errore interno del server.
 */
missionsRouter.get('/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  res.status(200).json({ message: `Missione con ID ${id} recuperata con successo!` });
});
/**
 * @swagger
 * /missions:
 *   post:
 *     description: Crea una nuova missione
 *     responses:
 *       201:
 *         description: Missione creata con successo!
 *       400:
 *         description: Dati non validi.
 *       401:
 *         description: Non autorizzato.
 *       404:
 *         description: Missione non trovata.
 *       500:
 *         description: Errore interno del server.
 */
missionsRouter.post('/', checkAuth, async (req: Request, res: Response) => {
  /*if (!req.body.name || !req.body.description) {
    return res.status(400).json({ message: 'Dati non validi.' });
  }*/
    let name:string = req.body.name;
    let description:string = req.body.description;
    const created = await Mission.create({ name, description });
    res.status(201).json(created);

});

/**
 * @swagger
 * /missions/:id:
 *   patch:
 *     description: Aggiorna una missione esistente
 *     responses:
 *       200:
 *         description: Missione aggiornata con successo!
 *       400:
 *         description: Dati non validi.
 *       401:
 *         description: Non autorizzato.
 *       404:
 *         description: Missione non trovata.
 *       500:
 *         description: Errore interno del server.
 */
missionsRouter.patch('/:id', checkAuth, (req: Request, res: Response) => {
  const { id } = req.params;
  if (!req.body?.name && !req.body?.description) {
    return res.status(400).json({ message: 'Dati non validi.' });
  }
  if(req === undefined) {
    return res.status(404).json({ message: 'Missione non trovata.' });
  }
  res.status(200).json({ message: `Missione con ID ${id} aggiornata con successo!` });
});

/**
 * @swagger
 * /missions/:id:
 *   delete:
 *     description: Elimina una missione esistente
 *     responses:
 *       200:
 *         description: Missione eliminata con successo!
 *       400:
 *         description: Dati non validi.
 *       401:
 *         description: Non autorizzato.
 *       404:
 *         description: Missione non trovata.
 */
missionsRouter.delete('/:id', checkAuth, (req: Request, res: Response) => {
  const { id } = req.params;
  if(req === undefined) {
    return res.status(404).json({ message: 'Missione non trovata.' });
  }
  res.status(200).json({ message: `Missione con ID ${id} eliminata con successo!` });
});

/**
 * @swagger
 * /missions/:id:
 *   put:
 *     description: Aggiorna completamente una missione esistente
 *     responses:
 *       405:
 *         description: Metodo non consentito.
 */
missionsRouter.put('/:id', checkAuth, (req: Request, res: Response) => {
  res.status(405).json({ message: 'Metodo non consentito.' });
});



export default missionsRouter;