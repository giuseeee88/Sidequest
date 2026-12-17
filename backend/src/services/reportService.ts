import {Report} from "../models/Database.ts";

export default async function reportMission(fkMissionId: number, fkUserIdReporter: number, fkUserIdReported: number, reason: string): Promise<Report> {
    return await Report.create({
        FkMissionId: fkMissionId,
        fkUserIdReporter: fkUserIdReporter,
        fkUserIdReported: fkUserIdReported,
        reason: reason
    });
}