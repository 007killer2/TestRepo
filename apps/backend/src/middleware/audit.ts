import {Request, Response, NextFunction} from "express";
import {auditContext} from "@backend/logger/audit-context";
import {AuthenticatedRequest} from "@backend/utils/utils";


export function auditMiddleware(req: Request, res: Response, next: NextFunction) {
    auditContext.run(
        {
            ip: req.ip,
            ua: req.headers['user-agent'],
            userId: (req as AuthenticatedRequest).user?.id?.toString() ?? null,
        },
        next
    );
}