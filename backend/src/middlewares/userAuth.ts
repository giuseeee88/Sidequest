import type { Request, Response, NextFunction } from "express";
import * as authService from "../services/authService.ts";
import { parseId } from "../utils/parseId.ts";

export async function checkAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const token = req.cookies?.access_token;
  if (!token) {
    res.status(401).json({ message: "Token mancante." });
    return;
  }

  const payload = authService.checkToken(token);
  if (!payload || typeof payload === "string" || typeof payload.id !== "number") {
    res.status(401).json({ message: "Token non valido o scaduto." });
    return;
  }

  const checkUserStillExists = await authService.getUserById(payload.id);
  if (!checkUserStillExists) {
    res.status(401).json({ message: "Utente non trovato." });
    return;
  }

  res.locals.userId = payload.id;
  next();
}

export async function optionalAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const token = req.cookies?.access_token;
  if (!token) {
    next();
    return;
  }

  const payload = authService.checkToken(token);
  if (payload && typeof payload !== "string" && typeof payload.id === "number") {
    const user = await authService.getUserById(payload.id);
    if (user) {
      res.locals.userId = payload.id;
    }
  }
  next();
}

export async function checkNotBanned(_req: Request, res: Response, next: NextFunction): Promise<void> {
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
}

export async function checkIsAdmin(_req: Request, res: Response, next: NextFunction): Promise<void> {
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
}

export async function checkIsNotAdmin(_req: Request, res: Response, next: NextFunction): Promise<void> {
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
}

export async function checkSelf(req: Request, res: Response, next: NextFunction): Promise<void> {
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
