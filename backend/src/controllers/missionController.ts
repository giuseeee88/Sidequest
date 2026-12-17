import * as missionService from '../services/missionService.ts';
import { authService } from '../services/authService.ts';
import type { Request, Response } from 'express';
import { parseId } from '../utils/parseId.ts';
import {
    adminSearchMissionsQuerySchema,
    createMissionSchema,
    moderateMissionSchema,
    searchMissionsQuerySchema,
    updateMissionSchema,
    type MissionListDTO,
} from '../schemas/missionSchema.ts';

export async function createMissionController(req: Request, res: Response): Promise<void> {
    const parsed = createMissionSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
        res.status(400).json({ message: parsed.error.issues[0]?.message ?? 'I dati della missione non sono validi.' });
        return;
    }

    const FkUserId = res.locals.userId as number | undefined;
    if (typeof FkUserId !== 'number') {
        res.status(401).json({ message: 'Utente non autenticato.' });
        return;
    }

    const { name, description, tasks, timer, preconditions, location, lat, lng, category } = parsed.data;

    const mission = await missionService.createMission({
        name,
        description,
        tasks,
        FkUserId,
        timer,
        preconditions,
        location,
        lat,
        lng,
        category,
    });
    res.status(201).json(mission);
}

export async function getAllMissionsController(req: Request, res: Response): Promise<void> {
    const parsed = searchMissionsQuerySchema.safeParse(req.query);
    if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Parametri di ricerca non validi." });
        return;
    }
    const missions = await missionService.getAllMissions(parsed.data);
    res.status(200).json(missions);
}

export async function getOwnedMissionsController(req: Request, res: Response): Promise<void> {
    const userId = res.locals.userId as number;
    const missions = await missionService.getMissionsByUserId(userId);
    res.status(200).json(missions);
}

export async function getAllMissionsAdminController(req: Request, res: Response): Promise<void> {
    const parsed = adminSearchMissionsQuerySchema.safeParse(req.query);
    if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Parametri di ricerca non validi." });
        return;
    }
    const missions = await missionService.getAllMissionsAdmin(parsed.data);
    res.status(200).json(missions);
}

export async function patchMissionController(req: Request<{ id: string }>, res: Response): Promise<void> {
    const parsed = updateMissionSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
        res.status(400).json({ message: parsed.error.issues[0]?.message ?? 'Dati non validi.' });
        return;
    }

    const missionId = parseId(req.params.id);
    if (missionId === null) {
        res.status(400).json({ error: 'ID della missione non valido.' });
        return;
    }

    const mission = await missionService.findMissionById(String(missionId));
    if (!mission) {
        res.status(404).json({ message: 'Missione non trovata.' });
        return;
    }

    const updatedMission = await missionService.updateMission(parsed.data, mission);
    res.status(200).json(updatedMission);
}

export async function deleteMissionController(req: Request<{ id: string }>, res: Response): Promise<void> {
    const missionId = parseId(req.params.id);
    if (missionId === null) {
        res.status(400).json({ error: 'ID della missione non valido.' });
        return;
    }
    const mission = await missionService.findMissionById(String(missionId));
    if (!mission) {
        res.status(404).json({ message: 'Missione non trovata.' });
        return;
    }
    await missionService.deleteMissionOwnUser(mission);
    res.status(200).json({ message: `Missione con ID ${missionId} eliminata con successo!` });
}

export async function getSingleMissionController(req: Request<{ id: string }>, res: Response): Promise<void> {
    const missionId = parseId(req.params.id);
    if (missionId === null) {
        res.status(400).json({ error: 'ID della missione non valido.' });
        return;
    }

    const mission = await missionService.getMissionEvenIfNotVisible(String(missionId));
    if (!mission) {
        res.status(404).json({ message: 'Missione non trovata.' });
        return;
    }

    if (!mission.isVisible) {
        const requesterId = res.locals.userId as number | undefined;
        const isAuthor = typeof requesterId === 'number' && mission.FkUserId === requesterId;
        const isAdmin = typeof requesterId === 'number' ? await authService.checkIsAdmin(requesterId) : false;

        if (!isAuthor && !isAdmin) {
            res.status(404).json({ message: 'Missione non trovata.' });
            return;
        }
    }

    res.status(200).json(mission);
}

export async function updateMissionVisibilityController(req: Request<{ id: string }>, res: Response): Promise<void> {
    const missionId = parseId(req.params.id);
    if (missionId === null) {
        res.status(400).json({ error: 'ID della missione non valido.' });
        return;
    }

    const parsed = moderateMissionSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Dati di moderazione non validi.' });
        return;
    }

    const mission = await missionService.getMissionEvenIfNotVisible(String(missionId));

    if (!mission) {
        res.status(404).json({ message: 'Missione non trovata.' });
        return;
    }

    if (mission.status === 'deleted_by_author' || mission.status === 'removed') {
        res.status(400).json({ error: 'Non puoi modificare la visibilità di una missione eliminata o rimossa definitivamente.' });
        return;
    }

    const updatedMission = await missionService.updateMissionVisibility(
        mission,
        parsed.data.status,
        parsed.data.moderationReason
    );

    res.status(200).json(updatedMission);
}

export async function getMissionsByUserIdController(req: Request<{ userId: string }>, res: Response<MissionListDTO | { error: string }>): Promise<void> {
    const userId = parseId(req.params.userId);
    if (userId === null) {
        res.status(400).json({ error: "ID utente non valido." });
        return;
    }
    const userMissions = await missionService.getMissionsByUserId(userId);
    res.status(200).json(userMissions);
}

export async function getMissionsByUserIdTodayController(req: Request<{ userId: string }>, res: Response<MissionListDTO | { error: string }>): Promise<void> {
    const userId = parseId(req.params.userId);
    if (userId === null) {
        res.status(400).json({ error: "ID utente non valido." });
        return;
    }
    const userMissionsToday = await missionService.getMissionsByUserIdToday(userId);
    res.status(200).json(userMissionsToday);
}
