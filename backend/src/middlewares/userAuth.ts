import type { Request, Response, NextFunction } from "express";
import { authService } from "../services/authService.ts";

export const userAuth = {
    checkAuth: (req: Request, res: Response, next: NextFunction) => {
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
    }
}