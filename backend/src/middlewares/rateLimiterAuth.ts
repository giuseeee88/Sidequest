import { rateLimit } from 'express-rate-limit'
import Router from 'express';
export const routerLimiterAuth = Router();

const limiter = rateLimit({
    windowMs: 10 * 60 * 1000, 
    limit: 10,
    message: { error: "Troppe richieste, riprova più tardi." },
    skipSuccessfulRequests: true,
})

routerLimiterAuth.use(limiter);