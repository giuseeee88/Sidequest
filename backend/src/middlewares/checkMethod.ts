import { Request, Response } from 'express';

export function missionsMethod(req: Request, res: Response, next: Function) {
    if(req.method === "GET" || req.method === "OPTIONS" || req.method === "HEAD" || req.method === "POST")
        next();
    else{
        res.status(405).json({ message: `Metodo ${req.method} non consentito.` });
        return;
    }
}
export function missionsIdMethod(req: Request, res: Response, next: Function) {
    if(req.method === "GET" || req.method === "OPTIONS" || req.method === "HEAD" || req.method === "PATCH" || req.method === "DELETE")
        next();
    else{
        res.status(405).json({ message: `Metodo ${req.method} non consentito.` });
        return;
    }
}

export function allowMethods(allowed: string[]) {
    return (req: Request, res: Response, next: Function) => {
        if (allowed.includes(req.method)) {
            next();
        } else {
            res.status(405).json({ message: `Metodo ${req.method} non consentito.` });
            return;
        }
    };
}

export function authMethod(req: Request, res: Response, next: Function) {
    if(req.method === "GET" || req.method === "POST" || req.method === "DELETE" || req.method === "OPTIONS" || req.method === "HEAD" || req.method === "PATCH"){
        next();
    }
    else{
        res.status(405).json({ message: `Metodo ${req.method} non consentito.` });
        return;
    }
}

export function authIdMethod(req: Request, res: Response, next: Function) {
    if(req.method === "GET" || req.method === "OPTIONS" || req.method === "HEAD" || req.method === "PATCH" || req.method === "DELETE")
        next();
    else{
        res.status(405).json({ message: `Metodo ${req.method} non consentito.` });
        return;
    }
}