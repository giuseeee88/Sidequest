import { rateLimit } from 'express-rate-limit';

export const authRateLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 10,
  message: { error: "Troppe richieste, riprova più tardi." },
  skipSuccessfulRequests: true,
});