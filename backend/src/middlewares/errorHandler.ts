import type { NextFunction, Request, Response } from "express";
import { ConnectionError, ValidationError } from "sequelize";
import { AppError } from "../utils/AppError.ts";

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    if (err.statusCode >= 500) {
      console.error(err);
    }
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  if (err instanceof SyntaxError && "status" in err && (err as { status?: number }).status === 400) {
    res.status(400).json({ error: "Body JSON non valido." });
    return;
  }

  if (err instanceof ConnectionError) {
    console.error(err);
    res.status(500).json({ error: "Connessione al database fallita." });
    return;
  }

  if (err instanceof ValidationError) {
    res.status(400).json({ error: "Dati non validi." });
    return;
  }

  console.error(err);
  res.status(500).json({ error: "Errore interno del server." });
}
