import type { Request, Response } from "express";
import { authService } from "../services/authService.ts";

export const authController = {
  async login(req: Request, res: Response): Promise<void> {
    const { email, password } = req.body ?? {};

    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
      res.status(400).json({ error: "Email e password sono obbligatorie." });
      return;
    }

    const token = await authService.login(email, password);

    if (!token) {
      res.status(401).json({ error: "Credenziali non valide." });
      return;
    }

    res.status(200).json({ token });
  },
};