import type { Request, Response, NextFunction } from "express";
import { authService } from "../services/authService.ts";

export const userAuth = {
    checkAuth: async (req: Request, res: Response, next: NextFunction) => {
        const token = req.cookies?.access_token;
        if (!token) {
            res.status(401).json({ message: "Token mancante." });
            return;
        }
        try {
            const payload = await authService.checkToken(token);
            if (!payload || typeof payload === "string" || typeof payload.id !== "number") {
                res.status(401).json({ message: "Token non valido." });
                return;
            }
            const checkUserStillExists = await authService.getUserById(payload.id);
            if (!checkUserStillExists) {
                res.status(401).json({ message: "Utente non trovato." });
                return;
            }
            res.locals.userId = payload.id;
            next();

        } catch (error) {
            res.status(401).json({ message: "Token non valido o scaduto." });
            return;
        }
    },

    optionalAuth: async (req: Request, res: Response, next: NextFunction) => {
        const token = req.cookies?.access_token;
        if (!token) {
            next();
            return;
        }
        try {
            const payload = await authService.checkToken(token);
            if (payload && typeof payload !== "string" && typeof payload.id === "number") {
                const user = await authService.getUserById(payload.id);
                if (user) {
                    res.locals.userId = payload.id;
                }
            }
        } catch {
            // Token non valido o scaduto: prosegue come visitatore non autenticato
        }
        next();
    },
    
    checkNotBanned: async (req: Request, res: Response, next: NextFunction) => {
        const userId = res.locals.userId as number | undefined;
        if (typeof userId !== "number") {
            res.status(401).json({ message: "Utente non autenticato." });
            return;
        }
        const isBanned = await authService.checkIsBanned(userId);
        if (isBanned === "permanent") {
            res.status(403).json({ message: "Mi dispiace, l'account è stato bannato permanentemente." });
            return;
        }
        if (isBanned) {
            res.status(403).json({ message: "Mi dispiace, l'account è temporaneamente bloccato fino al " + isBanned.toLocaleDateString() + "." });
            return;
        }
        next();
    },
    
    checkIsAdmin: async (req: Request, res: Response, next: NextFunction) => {
        const userId = res.locals.userId as number | undefined;
        if (typeof userId !== "number") {
            res.status(401).json({ message: "Utente non autenticato." });
            return;
        }

        const isAdmin = await authService.checkIsAdmin(userId);
        if (!isAdmin) {
            res.status(403).json({ message: "L'utente non è un admin." });
            return;
        }

        next();
    },

    checkIsNotAdmin: async (req: Request, res: Response, next: NextFunction) => {
        const userId = res.locals.userId as number | undefined;
        if (typeof userId !== "number") {
            res.status(401).json({ message: "Utente non autenticato." });
            return;
        }

        const isAdmin = await authService.checkIsAdmin(userId);
        if (isAdmin) {
            res.status(403).json({ message: "L'utente è un admin." });
            return;
        }

        next();
    },

    checkSelf: async (req: Request, res: Response, next: NextFunction) => {
        const userId = res.locals.userId as number | undefined;
        
        if (typeof userId !== "number") {
            res.status(401).json({ message: "Utente non autenticato." });
            return;
        }

        const paramId = Number(req.params.id);

        if (!Number.isInteger(paramId) || paramId <= 0) {
            res.status(400).json({ error: "ID utente non valido." });
            return;
        }

        if (userId !== paramId) {
            res.status(403).json({ message: "Non puoi accedere al profilo di un altro utente." });
            return;
        }

        next();
    }
};