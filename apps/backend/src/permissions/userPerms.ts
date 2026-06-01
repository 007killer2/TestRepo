import {UserService} from "@backend/services/user.service";
import {Request, Response, NextFunction} from "express";
import {AuthenticatedRequest} from "@backend/utils/utils";
import {userService} from "@backend/controllers";
import {CustomError} from "@backend/utils/customError";

export class UserPerms {


    static async canUpdate(req: Request, res: Response, next: NextFunction) {
        const {id: requesterUserId, role} = (req as AuthenticatedRequest).user;
        const targetUserId = req.params.userId;

        if (!requesterUserId) {
            res.status(403).json({
                message: 'Not authorized',
            });
            // throw new CustomError('Not authorized');
            return;
        }


        const isAdmin = role === 'admin';
        const isOwner = requesterUserId === targetUserId;

        if (!isAdmin && !isOwner) {
            res.status(403).json({
                message: 'You do not have permission to perform this action',
            });
            return;
        }

        next();
    }

    static async canDelete(req: Request, res: Response, next: NextFunction) {
        const {id: requesterUserId, role} = (req as AuthenticatedRequest).user;
        if (!requesterUserId) {
            res.status(403).json({
                message: 'Not authorized',
            });
            return;
        }

        const isAdmin = role === 'admin';

        if (!isAdmin) {
            res.status(403).json({
                message: 'You do not have permission to perform this action',
            });
            return;
        }

        next();
    }
}