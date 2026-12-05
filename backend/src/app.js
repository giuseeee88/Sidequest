import express from 'express';
import * as router from './routes/index.js';

const app = express();

app.use(express.json());

app.get('/', (req, res) => {
  res.status(404).json({ message: 'Api di prova' });
}); 

export default app;