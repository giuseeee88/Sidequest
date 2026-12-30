import type { Request, Response, NextFunction } from "express";
import * as authService from "../services/authService.ts";
import * as reportService from "../services/reportService.ts";
import { parseId } from "../utils/parseId.ts";

export async function checkReportOwnerOrAdmin(req: Request, res: Response, next: NextFunction): Promise<void> {
  const userId = res.locals.userId as number | undefined;
  if (typeof userId !== "number") {
    res.status(401).json({ message: "Utente non autenticato." });
    return;
  }

  const reportId = parseId(req.params.id);
  if (reportId === null) {
    res.status(400).json({ message: "ID del report non valido." });
    return;
  }

  const report = await reportService.getReportById(reportId);
  if (!report) {
    res.status(404).json({ message: "Report non trovato." });
    return;
  }

  const isAdmin = await authService.checkIsAdmin(userId);
  const isOwner = report.fkUserIdReporter === userId;

  if (!isAdmin && !isOwner) {
    res.status(403).json({ message: "Non hai i permessi necessari per accedere a questo report." });
    return;
  }

  res.locals.reportId = reportId;
  res.locals.report = report;
  res.locals.isAdmin = isAdmin;

  next();
}
