import type { Request, Response } from "express";
import * as appealService from '../services/appealService.ts';

export async function getAllAppeals(req: Request, res: Response): Promise<void> {
    const appeals = await appealService.getAllAppeals();
    res.status(200).json(appeals);
}