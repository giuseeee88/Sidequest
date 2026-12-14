import type { Request, Response } from 'express';
import type { User } from '../models/User.ts';
import { authService } from '../services/authService.ts';

const profileController = {
    findExistingUser: async (req: Request<{ id: string }>, res: Response): Promise<User | null> => {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            res.status(400).json({ error: 'ID utente non valido.' });
            return null;
        }

        const user = await authService.getUserById(id);

        if (!user) {
            res.status(404).json({ error: 'Utente non trovato.' });
            return null;
        }

        return user;
    },

    getProfile: async (req: Request<{ id: string }>, res: Response): Promise<void> => {
        const user = await profileController.findExistingUser(req, res);
        if (!user) return;

        res.status(200).json(user);
    },

    patchUserProfile: async (req: Request<{ id: string }>, res: Response): Promise<void> => {
        const user = await profileController.findExistingUser(req, res);
        if (!user) return;

        const { email, nickname, password } = req.body ?? {};
        
        const updates: { email?: string; nickname?: string; password?: string } = {};

        if (email !== undefined) {
            if (typeof email !== 'string' || !email.trim()) {
                res.status(400).json({ error: 'Email non valida.' });
                return;
            }
            updates.email = email.trim();
        }

        if (nickname !== undefined) {
            if (typeof nickname !== 'string' || !nickname.trim()) {
                res.status(400).json({ error: 'Nickname non valido.' });
                return;
            }
            updates.nickname = nickname.trim();
        }

        if (password !== undefined) {
            if (typeof password !== 'string' || !password) {
                res.status(400).json({ error: 'Password non valida.' });
                return;
            }
            updates.password = password;
        }

        if (Object.keys(updates).length === 0) {
            res.status(400).json({ error: 'Fornisci almeno un campo da aggiornare (email, nickname o password).' });
            return;
        }

        const updatedUser = await authService.updateUser(user.id, updates);

        if (!updatedUser) {
            res.status(409).json({ error: 'Email o nickname già utilizzati.' });
            return;
        }

        res.status(200).json(updatedUser);
    }
};

export default profileController;