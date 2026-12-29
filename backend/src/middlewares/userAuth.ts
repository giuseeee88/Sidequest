import type { Request, Response, NextFunction } from "express";
import * as authService from "../services/authService.ts";
import { parseId } from "../utils/parseId.ts";

export const userAuth = {
    checkAuth: async (req: Request, res: Response, next: NextFunction) => {
        const token = req.cookies?.access_token;
        if (!token) {
            res.status(401).json({ message: "Token mancante." });
            return;
        }
        let payload;
        try {
            payload = await authService.checkToken(token);
        } catch (error) {
            console.warn("Verifica token fallita:", error);
            res.status(401).json({ message: "Token non valido o scaduto." });
            return;
        }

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
    },

    optionalAuth: async (req: Request, res: Response, next: NextFunction) => {
        const token = req.cookies?.access_token;
        if (!token) {
            next();
            return;
        }
        let payload;
        try {
            payload = await authService.checkToken(token);
        } catch (error) {
            console.warn("Token opzionale non valido o scaduto:", error);
            next();
            return;
        }

        if (payload && typeof payload !== "string" && typeof payload.id === "number") {
            const user = await authService.getUserById(payload.id);
            if (user) {
                res.locals.userId = payload.id;
            }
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

        const paramId = parseId(req.params.id);

        if (paramId === null) {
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