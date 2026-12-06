import express, { type Request, type Response } from 'express';
import swaggerUI from 'swagger-ui-express';
import swaggerJSDoc from 'swagger-jsdoc';
import router from './routes/router.ts';

const app = express();

app.use(express.json());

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

app.use(router);

export default app;