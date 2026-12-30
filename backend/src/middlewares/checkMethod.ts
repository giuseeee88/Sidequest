import type { Request, Response, NextFunction } from 'express';

export function missionMethod(req: Request, res: Response, next: NextFunction) {
    if(req.method === "GET" || req.method === "OPTIONS" || req.method === "HEAD" || req.method === "POST")
        next();
    else{
        res.status(405).json({ message: `Metodo ${req.method} non consentito.` });
        return;
    }
}
export function missionGetOnlyMethod(req: Request, res: Response, next: NextFunction) {
    if(req.method === "GET" || req.method === "OPTIONS" || req.method === "HEAD")
        next();
    else{
        res.status(405).json({ message: `Metodo ${req.method} non consentito.` });
        return;
    }
}
export function missionIdMethod(req: Request, res: Response, next: NextFunction) {
    if(req.method === "GET" || req.method === "OPTIONS" || req.method === "HEAD" || req.method === "PATCH" || req.method === "DELETE")
        next();
    else{
        res.status(405).json({ message: `Metodo ${req.method} non consentito.` });
        return;
    }
}

export function authAllMethod(req: Request, res: Response, next: NextFunction) {
    res.status(405).json({ message: `Metodo ${req.method} non consentito.` });
}
    

export function authLoginMethod(req: Request, res: Response, next: NextFunction) {
    if(req.method === "POST" || req.method === "OPTIONS" || req.method === "HEAD")
        next();
    else{
        res.status(405).json({ message: `Metodo ${req.method} non consentito.` });
        return;
    }
}

export function authLogoutMethod(req: Request, res: Response, next: NextFunction) {
    if(req.method === "POST" || req.method === "OPTIONS" || req.method === "HEAD")
        next();
    else{
        res.status(405).json({ message: `Metodo ${req.method} non consentito.` });
        return;
    }
}

export function authSignUpMethod(req: Request, res: Response, next: NextFunction) {
    if(req.method === "POST" || req.method === "OPTIONS" || req.method === "HEAD")
        next();
    else{
        res.status(405).json({ message: `Metodo ${req.method} non consentito.` });
        return;
    }
}

export function authPasswordResetsMethod(req: Request, res: Response, next: NextFunction) {
    if(req.method === "POST" || req.method === "OPTIONS" || req.method === "HEAD")
        next();
    else{
        res.status(405).json({ message: `Metodo ${req.method} non consentito.` });
        return;
    }
}

export function authPasswordMethod(req: Request, res: Response, next: NextFunction) {
    if(req.method === "PATCH" || req.method === "OPTIONS" || req.method === "HEAD")
        next();
    else{
        res.status(405).json({ message: `Metodo ${req.method} non consentito.` });
        return;
    }
}

export function authMethod(req: Request, res: Response, next: NextFunction) {
    if(req.method === "GET" || req.method === "POST" || req.method === "DELETE" || req.method === "OPTIONS" || req.method === "HEAD" || req.method === "PATCH"){
        next();
    }
    else{
        res.status(405).json({ message: `Metodo ${req.method} non consentito.` });
        return;
    }
}

export function authIdMethod(req: Request, res: Response, next: NextFunction) {
    if(req.method === "DELETE" || req.method === "OPTIONS" || req.method === "HEAD")
        next();
    else{
        res.status(405).json({ message: `Metodo ${req.method} non consentito.` });
        return;
    }
}

export function appealMethod(req: Request, res: Response, next: NextFunction) {
    if(req.method === "GET" || req.method === "POST" || req.method === "OPTIONS" || req.method === "HEAD")
        next();
    else{
        res.status(405).json({ message: `Metodo ${req.method} non consentito.` });
        return;
    }
}

export function userMethod(req: Request, res: Response, next: NextFunction) {
    if(req.method === "GET" || req.method === "OPTIONS" || req.method === "HEAD")
        next();
    else{
        res.status(405).json({ message: `Metodo ${req.method} non consentito.` });
        return;
    }
}

export function profileMethod(req: Request, res: Response, next: NextFunction) {
    if(req.method === "GET" || req.method === "PATCH" || req.method === "OPTIONS" || req.method === "HEAD")
        next();
    else{
        res.status(405).json({ message: `Metodo ${req.method} non consentito.` });
        return;
    }
}

export function profileSuspensionMethod(req: Request, res: Response, next: NextFunction) {
    if(req.method === "PATCH" || req.method === "OPTIONS" || req.method === "HEAD")
        next();
    else{
        res.status(405).json({ message: `Metodo ${req.method} non consentito.` });
        return;
    }
}

export function participationMethod(req: Request, res: Response, next: NextFunction) {
    if(req.method === "GET" || req.method === "POST" || req.method === "DELETE" || req.method === "OPTIONS" || req.method === "HEAD")
        next();
    else{
        res.status(405).json({ message: `Metodo ${req.method} non consentito.` });
        return;
    }
}

export function taskIdMethod(req: Request, res: Response, next: NextFunction) {
    if(req.method === "GET" || req.method === "POST" || req.method === "PATCH" || req.method === "DELETE" || req.method === "OPTIONS" || req.method === "HEAD")
        next();
    else{
        res.status(405).json({ message: `Metodo ${req.method} non consentito.` });
        return;
    }
}

export function reportMethod(req: Request, res: Response, next: NextFunction) {
    if(req.method === "GET" || req.method === "POST" || req.method === "OPTIONS" || req.method === "HEAD")
        next();
    else{
        res.status(405).json({ message: `Metodo ${req.method} non consentito.` });
        return;
    }
}

export function reportIdMethod(req: Request, res: Response, next: NextFunction) {
    if(req.method === "GET" || req.method === "PATCH" || req.method === "OPTIONS" || req.method === "HEAD")
        next();
    else{
        res.status(405).json({ message: `Metodo ${req.method} non consentito.` });
        return;
    }
}