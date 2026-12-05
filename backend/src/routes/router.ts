import { Router, type Request, type Response } from 'express';

const router = Router(); 

router.get('/', (req: Request, res: Response) => {
  res.status(200).json({ message: 'sono il router principale!!!' });
});

export default router;