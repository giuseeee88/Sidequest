import { type Request, type Response } from 'express';
import {
    createReport as createReportService,
    getReportsByUserId,
    adminApproveReport,
    adminRejectReport,
    getAllReports,
} from '../services/reportService.ts';
import * as missionService from '../services/missionService.ts';
import { authService } from '../services/authService.ts';
import { createReportSchema, adminReportDecisionSchema } from '../schemas/reportSchema.ts';
import type { Report } from '../models/Report.ts';

export const reportController = {
    createReport: async (req: Request, res: Response): Promise<void> => {
        const parsed = createReportSchema.safeParse(req.body ?? {});
        if (!parsed.success) {
            res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Dati del report non validi.' });
            return;
        }

        const { FkMissionId, fkUserIdReported, reason } = parsed.data;
        const fkUserIdReporter = res.locals.userId as number;

        if (FkMissionId !== null) {
            const mission = await missionService.getMissionEvenIfNotVisible(String(FkMissionId));
            if (!mission) {
                res.status(404).json({ error: 'Missione non trovata.' });
                return;
            }
            if (!mission.isVisible) {
                res.status(400).json({ error: 'La missione non è più visibile e non può essere segnalata.' });
                return;
            }
            if (mission.FkUserId === fkUserIdReporter) {
                res.status(400).json({ error: 'Non puoi segnalare una tua missione.' });
                return;
            }
        }

        if (fkUserIdReported !== null) {
            if (fkUserIdReported === fkUserIdReporter) {
                res.status(400).json({ error: 'Non puoi segnalare te stesso.' });
                return;
            }
            const reportedUser = await authService.getUserById(fkUserIdReported);
            if (!reportedUser) {
                res.status(404).json({ error: 'Utente segnalato non trovato.' });
                return;
            }
            if (reportedUser.isAdmin) {
                res.status(403).json({ error: 'Non puoi segnalare un amministratore.' });
                return;
            }
        }

        const report = await createReportService(FkMissionId, fkUserIdReporter, fkUserIdReported, reason);
        res.status(201).json(report);
    },
    getReports: async (req: Request, res: Response): Promise<void> => {
        const userId = res.locals.userId as number;
        const isAdmin = await authService.checkIsAdmin(userId);
        let reports = null;
        if(isAdmin) 
            reports = await getAllReports();
        else 
            reports = await getReportsByUserId(userId);
        if (!isAdmin && reports.length === 0) {
            res.status(404).json({ message: 'Non possiedi alcun report' });
        } else if (isAdmin && reports.length === 0) {
            res.status(404).json({ message: 'Non ci sono report da visualizzare' });
        } else {
            res.status(200).json({ reports });
        }
    },
    getReport: async (req: Request, res: Response): Promise<void> => {
        const report = res.locals.report as Report;
        res.status(200).json({ report });
    },
    adminReport: async (req: Request, res: Response): Promise<void> => {
        const report = res.locals.report as Report;

        if (report.status !== 'pending') {
            res.status(400).json({ error: 'Il report è già stato gestito.' });
            return;
        }

        const parsed = adminReportDecisionSchema.safeParse(req.body ?? {});
        if (!parsed.success) {
            res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Decisione non valida. Deve essere "approve" o "reject".' });
            return;
        }

        const { decision, decisionReason, missionAction, banUser } = parsed.data;

        if (decision === 'approve') {
            const updatedReport = await adminApproveReport(report, decisionReason, { missionAction, banUser });
            res.status(200).json({ message: 'Report approvato e azioni intraprese.', report: updatedReport });
        } else {
            const updatedReport = await adminRejectReport(report, decisionReason);
            res.status(200).json({ message: 'Report respinto.', report: updatedReport });
        }
    },
};

export default reportController;
