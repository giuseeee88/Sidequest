import { type Request, type Response } from 'express';
export const reportController = {
    createReport:async (req: Request, res: Response): Promise<void> => {
        
        res.status(200).json({ message: 'Report created successfully' });
    }
}

export default reportController;