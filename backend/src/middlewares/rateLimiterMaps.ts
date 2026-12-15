import { rateLimit } from 'express-rate-limit';

 const mapsRateLimiter = rateLimit({
  windowMs: 1000,
  limit: 1,
  message: { error: "Troppe richieste, riprova più tardi." },
  skipSuccessfulRequests: false,
});
export default mapsRateLimiter;