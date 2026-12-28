import express from 'express';
import cookieParser from "cookie-parser";
import swaggerUI from 'swagger-ui-express';
import swaggerJSDoc from 'swagger-jsdoc';
import router from './routes/router.ts';
import morgan from 'morgan';
import cors from 'cors';
import { errorHandler } from './middlewares/errorHandler.ts';
import { rateLimit } from 'express-rate-limit'

const rateLimiter = rateLimit({
  windowMs: 30 * 60 * 1000, 
  limit: 150, 
  message: { error: "Troppe richieste, riprova più tardi." },
});

const allowedOrigin = process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173';

const app = express();
app.disable('x-powered-by');
app.use(morgan('dev'));

app.use(cors({
  origin: allowedOrigin,
  credentials: true,
}));

app.use(cookieParser());
app.use(express.json());
app.use(rateLimiter);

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
  app.get('/api-docs.json', (req, res) => {
    res.json(swaggerSpec);
  });
  app.use('/api-docs', swaggerUI.serve, swaggerUI.setup(swaggerSpec));
}

app.use(router);
app.use(errorHandler);

export default app;