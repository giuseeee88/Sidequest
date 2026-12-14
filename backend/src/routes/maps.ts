import { Router } from "express";
import { handleForwardGeocode, handleReverseGeocode } from "../controllers/mapsControllers.ts";
import {userAuth} from "../middlewares/userAuth.ts";
import mapsRateLimiter from "../middlewares/rateLimiterMaps.ts";

const geocodingRouter = Router();

geocodingRouter.all("/", userAuth.checkAuth, mapsRateLimiter);

geocodingRouter.get("/forward", handleForwardGeocode);

geocodingRouter.get("/reverse", handleReverseGeocode);

export default geocodingRouter;