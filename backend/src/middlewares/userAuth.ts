import "express";
import { type Request, type Response, NextFunction } from "express";
import {Router} from "express";
const checkAuth: Router = Router();

checkAuth.use((req: Request, res: Response, next: NextFunction) => {
    
    console.log("Middleware chiamato");
    next();
})

export default checkAuth;