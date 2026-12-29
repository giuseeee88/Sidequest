import { Mission, Report, User } from "../models/Database.ts";
import type { AdminReportDecisionDTO, CreateReportDTO } from "../schemas/reportSchema.ts";

export async function createReport(fkUserIdReporter: number, dto: CreateReportDTO): Promise<Report> {
    return await Report.create({
        ...dto,
        fkUserIdReporter,
    });
}

export async function getReportsByUserId(userId: number): Promise<Report[]> {
    return await Report.findAll({
        where: {
            fkUserIdReporter: userId,
        },
    });
}

export async function isOwnerOfReport(userId: number, reportId: number): Promise<boolean> {
    const report = await Report.findOne({
        where: {
            id: reportId,
            fkUserIdReporter: userId,
        },
    });
    return report !== null;
}

export async function getReportById(reportId: number): Promise<Report | null> {
    return await Report.findOne({
        where: {
            id: reportId,
        },
    });
}

export async function adminApproveReport(report: Report, dto: AdminReportDecisionDTO): Promise<Report> {
    await report.update({
        status: "accepted",
        decisionReason: dto.decisionReason,
    });

    if (report.FkMissionId !== null) {
        const newMissionStatus = dto.missionAction === "remove" ? "removed" : "suspended";
        await Mission.update(
            { isVisible: false, status: newMissionStatus, moderationReason: dto.decisionReason },
            { where: { id: report.FkMissionId } }
        );
    }

    if (report.fkUserIdReported !== null) {
        const reportedUser = await User.findByPk(report.fkUserIdReported);
        if (reportedUser && !reportedUser.isAdmin) {
            if (dto.banUser) {
                await reportedUser.update({ isBanned: true, dataSuspended: null });
            } else if (!reportedUser.isBanned) {
                const suspendUntil = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
                if (!reportedUser.dataSuspended || reportedUser.dataSuspended < suspendUntil) {
                    await reportedUser.update({ dataSuspended: suspendUntil });
                }
            }
        }
    }

    return report;
}

export async function adminRejectReport(report: Report, decisionReason: string): Promise<Report> {
    await report.update({
        status: "rejected",
        decisionReason,
    });
    
    return report;
}

export async function getAllReports(): Promise<Report[]> {
    return await Report.findAll();
}