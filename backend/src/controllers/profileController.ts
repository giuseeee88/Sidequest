import type { Request, Response } from 'express';
import * as authService from '../services/authService.ts';
import { formatProfile, updateProfileSchema, updateSuspensionSchema } from '../schemas/profileSchema.ts';
import { parseId } from '../utils/parseId.ts';

type UserResult = Awaited<ReturnType<typeof authService.getUserById>>;

const MAX_INT32 = 2147483647;

const profileController = {
    findExistingUserById: async (id: number, res: Response): Promise<UserResult> => {
        if (!Number.isInteger(id) || id <= 0 || id > MAX_INT32) {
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
        const parsedId = parseId(req.params.id);
        if (parsedId === null) {
            res.status(400).json({ error: 'ID utente non valido.' });
            return null;
        }
        return profileController.findExistingUserById(parsedId, res);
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

        const parsed = updateProfileSchema.safeParse(req.body ?? {});
        if (!parsed.success) {
            res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Dati non validi.' });
            return;
        }

        const updatedUser = await authService.updateUser(user.id, parsed.data);

        if (!updatedUser) {
            res.status(409).json({ error: 'Email o nickname già utilizzati.' });
            return;
        }

        res.status(200).json(updatedUser);
    },

    handleBanUser: async (req: Request, res: Response): Promise<void> => {
        const parsed = updateSuspensionSchema.safeParse(req.body ?? {});
        if (!parsed.success) {
            res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Dati non validi.' });
            return;
        }

        const { userId, dataSuspended } = parsed.data;

        const user = await profileController.findExistingUserById(userId, res);
        if (!user) return;

        if (user.isAdmin) {
            res.status(403).json({ error: 'Non puoi sospendere un amministratore.' });
            return;
        }

        let updatedUser: UserResult;

        if (dataSuspended === 'ban')
            updatedUser = await authService.updateBanStatus(user.id);
        else if (dataSuspended === null)
            updatedUser = await authService.updateSuspendedUser(user.id, null);
        else {
            const today = new Date().toISOString().slice(0, 10);
            if (dataSuspended <= today) {
                res.status(400).json({ error: 'La data di fine sospensione deve essere successiva a oggi (oppure null per sbannare).' });
                return;
            }

            updatedUser = await authService.updateSuspendedUser(user.id, dataSuspended);
        }

        if (!updatedUser) {
            res.status(404).json({ error: 'Utente non trovato.' });
            return;
        }

        res.status(200).json(updatedUser);
    }
};

export default profileController;