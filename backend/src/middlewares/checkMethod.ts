import { Request, Response } from 'express';

export function missionsMethod(req: Request, res: Response, next: Function) {
    if(req.method === "GET" || req.method === "OPTIONS" || req.method === "HEAD" || req.method === "POST")
        next();
    else{
        res.status(405).json({ message: `Metodo ${req.method} non consentito.` });
        return;
    }
}