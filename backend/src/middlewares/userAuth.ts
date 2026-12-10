import "express";
import { type Request, type Response, NextFunction } from "express";
import {Router} from "express";
import { authService } from "../services/authService.ts";
export const checkAuth: Router = Router();

checkAuth.use((req: Request, res: Response, next: NextFunction) => {
    const token = req.cookies?.access_token;
    if (!token) {
        res.status(401).json({ message: "Token mancante." });
        return;
    }
    try {
        authService.checkToken(token);
    } catch (error) {
        res.status(401).json({ message: "Token non valido o scaduto." });
        return;
    }
    next();
})

export default checkAuth;