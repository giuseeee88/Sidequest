import jwt from "jsonwebtoken";
import type { Request, Response } from "express";
import { User } from "../models/Database.ts";

export const loginController = {
  async checkCredentials(email: string, password: string): Promise<boolean> {
    const found = await User.findOne({
      where: {
        email,
        password: User.hashPassword(password),
      },
    });

    return found !== null;
  },

  issueToken(email: string): string {
    const secret = process.env.JWT_SECRET ?? "dev-secret";
    return jwt.sign({ email }, secret, { expiresIn: "24h" });
  },

  async login(req: Request, res: Response): Promise<void> {
    const { email, password } = req.body ?? {};

    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
      res.status(400).json({ error: "Email e password sono obbligatorie." });
      return;
    }

    const isAuthenticated = await loginController.checkCredentials(email, password);

    if (!isAuthenticated) {
      res.status(401).json({ error: "L'utente non esiste sul database." });
      return;
    }

    const token = loginController.issueToken(email);
    res.status(200).json({ token });
  },
};