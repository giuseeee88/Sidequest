import type { Request, Response } from "express";
import * as authService from "../services/authService.ts";
import { sendPasswordResetEmail } from "../services/mailService.ts";
import {
  loginSchema,
  signUpSchema,
  deleteAccountSchema,
  requestPasswordResetSchema,
  resetPasswordSchema,
} from "../schemas/authSchema.ts";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
};

const authController = {
  async login(req: Request, res: Response): Promise<void> {
    const parsed = loginSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Email e password sono obbligatorie." });
      return;
    }
    const id = await authService.getUserIdByEmail(parsed.data.email);
    
    if (id === null) {
      res.status(401).json({ error: "Credenziali non valide." });
      return;
    }
    const token = await authService.login(id, parsed.data);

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
    const parsed = signUpSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Email, nickname e password sono obbligatori." });
      return;
    }

    const user = await authService.signUp(parsed.data);
    
    if (!user) {
      res.status(400).json({ error: "Email o nickname già utilizzati." });
      return;
    }
    res.status(201).json({ message: "Utente registrato con successo." });
  },

  async deleteAccount(req: Request<{ id: string }>, res: Response): Promise<void> {
    const targetId = Number(req.params.id);

    const parsed = deleteAccountSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Email e password sono obbligatorie." });
      return;
    }
    const isValid = await authService.checkCredentialsById(targetId, parsed.data);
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

  async requestPasswordReset(req: Request, res: Response): Promise<void> {
    const parsed = requestPasswordResetSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Email non valida." });
      return;
    }

    const { email } = parsed.data;
    const token = await authService.createPasswordResetToken(email);

    if (token) {
      await sendPasswordResetEmail(email, token);
    }

    res.status(202).json({
      message: "Se l'email è registrata, riceverai le istruzioni per reimpostare la password.",
    });
  },

  async resetPassword(req: Request, res: Response): Promise<void> {
    const parsed = resetPasswordSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Dati non validi." });
      return;
    }

    const { token, newPassword } = parsed.data;
    const updated = await authService.resetPassword(token, newPassword);

    if (!updated) {
      res.status(400).json({ error: "Token non valido o scaduto." });
      return;
    }

    res.status(200).json({ message: "Password aggiornata con successo." });
  },
  
};

export default authController;