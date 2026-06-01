import {Request, Response, NextFunction} from "express";
import {AuthenticatedRequest} from "@backend/utils/utils";
import {userRepository} from "@backend/services";

export const checkPerm = async (req: Request, res: Response, next: NextFunction) => {
    const {id: requesterId} = (req as AuthenticatedRequest).user;

    const targetUserId = req.params.id;
    if (!requesterId) {
        res.status(401).json({
            message: "Not authorized"
        });
        return;
    }

    const user = await userRepository.findById(requesterId);

    if (!user) {
        res.status(401).json({
            message: "Not authorized or not found"
        });
        return;
    }

    const isAdmin = user.role === "admin";

    const isOwner = requesterId === targetUserId;

    if (!isAdmin && !isOwner) {
        res.status(401).json({
            message: "Access denied. Don't have permission to perform this action"
        });
        return;
    }


    next();

}