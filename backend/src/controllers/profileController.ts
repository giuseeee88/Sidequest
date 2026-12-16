import type { Request, Response } from 'express';
import { z } from 'zod';
import { authService } from '../services/authService.ts';
import authController from "./authController.ts";
import { formatProfile } from '../schemas/profileSchema.ts';

type UserResult = Awaited<ReturnType<typeof authService.getUserById>>;

const suspendedDateSchema = z.string().transform((val) => {
    const parts = val.split('-');
    if (parts.length === 3 && parts[0]?.length === 2 && parts[1]?.length === 2 && parts[2]?.length === 4) {
        return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }
    return val;
}).pipe(z.iso.date());

const profileController = {
    findExistingUserById: async (id: number, res: Response): Promise<UserResult> => {
        if (!Number.isInteger(id) || id <= 0 || isNaN(id)) {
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

    findExistingUser: async (req: Request<{ id: string }>, res: Response): Promise<UserResult> => {
        return profileController.findExistingUserById(Number(req.params.id), res);
    },

    getProfile: async (req: Request<{ id: string }>, res: Response): Promise<void> => {
        const user = await profileController.findExistingUser(req, res);
        if (!user) return;

        const requesterId = res.locals.userId as number | undefined;
        const isOwner = requesterId === user.id;
        const isAdmin = requesterId !== undefined ? await authService.checkIsAdmin(requesterId) : false;
        const formatted = formatProfile(user.toJSON(), { isAdmin, isOwner });
        res.status(200).json(formatted);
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
    },

    handleBanUser: async (req: Request, res: Response): Promise<void> => {
        const { userId, dataSuspended } = req.body ?? {};

        if (typeof userId !== 'number') {
            res.status(400).json({ error: 'ID utente non valido.' });
            return;
        }

        const user = await profileController.findExistingUserById(userId, res);
        if (!user) return;

        if (user.isAdmin) {
            res.status(403).json({ error: 'Non puoi sospendere un amministratore.' });
            return;
        }

        if (dataSuspended === undefined) {
            res.status(400).json({ error: 'Il campo dataSuspended è obbligatorio (ban, YYYY-MM-DD, DD-MM-YYYY oppure null).' });
            return;
        }

        let updatedUser: UserResult;

        if (dataSuspended === 'ban') 
            updatedUser = await authService.updateBanStatus(user.id);
            
        else if (dataSuspended === null) 
            updatedUser = await authService.updateSuspendedUser(user.id, null);
        else {
            if (typeof dataSuspended !== 'string') {
                res.status(400).json({ error: 'Formato data non valido. Usa YYYY-MM-DD, DD-MM-YYYY, "ban" oppure null.' });
                return;
            }

            const parsedDate = suspendedDateSchema.safeParse(dataSuspended);
            if (!parsedDate.success) {
                res.status(400).json({ error: 'Formato data non valido. Usa YYYY-MM-DD, DD-MM-YYYY, "ban" oppure null.' });
                return;
            }

            const isoDate = parsedDate.data;

            const today = new Date().toISOString().slice(0, 10);
            if (isoDate <= today) {
                res.status(400).json({ error: 'La data di fine sospensione deve essere successiva a oggi (oppure null per sbannare).' });
                return;
            }

            updatedUser = await authService.updateSuspendedUser(user.id, isoDate);
        }

        if (!updatedUser) {
            res.status(404).json({ error: 'Utente non trovato.' });
            return;
        }

        res.status(200).json(updatedUser);
    }
};

export default profileController;