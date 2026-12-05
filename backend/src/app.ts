import express, { type Request, type Response } from 'express';
import swaggerUI from 'swagger-ui-express';
import swaggerJSDoc from 'swagger-jsdoc';
import router from './routes/router.ts';


const app = express();

app.use(express.json());

// Ci assicuriamo che solo gli sviluppatori possano accedere alla documentazione Swagger in ambiente di sviluppoù
if (process.env.NODE_ENV !== 'production') {
  const swaggerSpec = swaggerJSDoc({
    definition: {
      openapi: '3.1.0',
      info: {
        title: 'Sidequest API',
        version: '1.0.0',
      },
    },
    apis: ['./src/routes/*.ts'], 
  });
  app.use('/api-docs', swaggerUI.serve, swaggerUI.setup(swaggerSpec));
}

app.use(router);
app.get('/', (req: Request, res: Response) => {
  res.status(200).json({ message: 'Prova di middleware' });
});

export default app;