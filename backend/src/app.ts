import express, { type Request, type Response } from 'express';
import * as router from './routes/index.js';

const app = express();

app.use(express.json());

app.get('/', (req: Request, res: Response) => {
  res.status(200).json({ message: 'Welcome to the Sidequest API!!!!!' });
});

export default app;