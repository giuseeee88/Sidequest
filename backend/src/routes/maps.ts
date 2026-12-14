import { Router } from "express";
import {
  handleForwardGeocode,
  handleReverseGeocode,
} from "../controllers/mapsControllers.ts";

const geocodingRouter = Router();

geocodingRouter.get("/forward", handleForwardGeocode);

geocodingRouter.get("/reverse", handleReverseGeocode);

export default geocodingRouter;