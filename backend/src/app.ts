import express, { type Request, type Response } from 'express';
import swaggerUI from 'swagger-ui-express';
import swaggerJSDoc from 'swagger-jsdoc';
import router from './routes/router.ts';
import { errorHandler } from './middlewares/errorHandler.ts';

const app = express();

app.use(express.json());

if (process.env.NODE_ENV === 'development') {
  const swaggerSpec = swaggerJSDoc({
    definition: {
      openapi: '3.1.0',
      info: {
        title: 'Sidequest API',
        version: '1.0.0',
        description: 'API per la gestione delle missioni di Sidequest',
      },
    },
    apis: ['./src/routes/*.ts'], 
  });
  app.use('/api-docs', swaggerUI.serve, swaggerUI.setup(swaggerSpec));
}
app.use(router);
app.use(errorHandler);

export default app;