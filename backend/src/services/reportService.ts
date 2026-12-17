import { Mission, Report, User } from "../models/Database.ts";

export async function createReport(
    fkMissionId: number | null,
    fkUserIdReporter: number,
    fkUserIdReported: number | null,
    reason: string
): Promise<Report> {
    return await Report.create({
        FkMissionId: fkMissionId,
        fkUserIdReporter: fkUserIdReporter,
        fkUserIdReported: fkUserIdReported,
        reason: reason,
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

export async function adminApproveReport(
    report: Report,
    decisionReason: string,
    options: { missionAction: "suspend" | "remove"; banUser: boolean }
): Promise<Report> {
    await report.update({
        status: "accepted",
        decisionReason,
    });

    if (report.FkMissionId !== null) {
        const newMissionStatus = options.missionAction === "remove" ? "removed" : "suspended";
        await Mission.update(
            { isVisible: false, status: newMissionStatus, moderationReason: decisionReason },
            { where: { id: report.FkMissionId } }
        );
    }

    if (report.fkUserIdReported !== null) {
        const reportedUser = await User.findByPk(report.fkUserIdReported);
        if (reportedUser && !reportedUser.isAdmin) {
            if (options.banUser) {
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
