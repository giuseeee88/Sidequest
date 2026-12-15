import type { Request, Response } from "express";
import { authService } from "../services/authService.ts";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
};

const authController = {
  async login(req: Request, res: Response): Promise<void> {
    const { email, password } = req.body ?? {};

    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
      res.status(400).json({ error: "Email e password sono obbligatorie." });
      return;
    }
    const id = await authService.getUserIdByEmail(email);
    
    if (id === null) {
      res.status(401).json({ error: "Credenziali non valide." });
      return;
    }
    const token = await authService.login(id, email, password);

    if (!token) {
      res.status(401).json({ error: "Credenziali non valide." });
      return;
    }

    res.cookie("access_token", token, {
      ...cookieOptions,
      maxAge: 24 * 60 * 60 * 1000,
    });
    
    res.status(200).json({ message: "Login effettuato con successo." });
  },
  
  async signUp(req: Request, res: Response): Promise<void> {
    const isAdmin = false;
    const { email, nickname, password, isActive, dataSuspended } = req.body ?? {};

    if (typeof email !== "string" || typeof nickname !== "string" || typeof password !== "string" ||
    !email.trim() || !nickname.trim() || !password) {
      res.status(400).json({ error: "Email, nickname e password sono obbligatori." });
      return;
    }

    const user = await authService.signUp({
      email,
      nickname,
      password,
      isAdmin,
      isActive,
      dataSuspended,
    });
    
    if (!user) {
      res.status(400).json({ error: "Email o nickname già utilizzati." });
      return;
    }
    res.status(201).json({ message: "Utente registrato con successo." });
  },

  async deleteAccount(req: Request<{ id: string }>, res: Response): Promise<void> {
    const targetId = Number(req.params.id);

    const { email, password } = req.body ?? {};
    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
      res.status(400).json({ error: "Email e password sono obbligatorie." });
      return;
    }

    const isValid = await authService.checkCredentialsById(targetId, email, password);
    if (!isValid) {
      res.status(401).json({ error: "Credenziali non valide." });
      return;
    }

    const deleted = await authService.deleteAccount(targetId);
    if (!deleted) {
      res.status(404).json({ error: "Utente non trovato." });
      return;
    }

    res.clearCookie("access_token", cookieOptions);
    res.status(200).json({ message: "Utente eliminato con successo." });
  },

  async logout(req: Request, res: Response): Promise<void> {
    res.clearCookie("access_token", cookieOptions);
    res.status(200).json({ message: 'Logout effettuato con successo.' });  
  },
  
  async getAllUsers(_req: Request, res: Response): Promise<void> {
    const users = await authService.getAllUsers();
    res.status(200).json(users);
  },
  async logoutBannedUser(req: Request, res: Response, id: number): Promise<void> {

    const { email, password } = req.body ?? {};
    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
      res.status(400).json({ error: "Email e password sono obbligatorie." });
      return;
    }

    const isValid = await authService.checkCredentialsById(id, email, password);
    if (!isValid) {
      res.status(401).json({ error: "Credenziali non valide." });
      return;
    }

    res.clearCookie("access_token", cookieOptions);
    res.status(200).json({ message: 'Logout effettuato con successo.' });
  }
};

export default authController;