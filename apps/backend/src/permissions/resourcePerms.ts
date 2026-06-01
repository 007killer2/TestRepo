import {NextFunction, Request, Response} from "express";
import {AuthenticatedRequest} from "@backend/utils/utils";
import {resourceService, userService} from "@backend/controllers";


export class ResourcePerms {


    static async canEdit(req: Request, res: Response, next: NextFunction) {
        const {id: requesterUserId, role} = (req as AuthenticatedRequest).user;

        if (!requesterUserId) {
            res.status(403).json({
                message: "Not authorized",
            });
            return;
        }

        const targetResourceId = req.params.id;

        if (!targetResourceId) {
            res.status(403).json({
                message: "Not authorized or invalid resourceId",
            });
            return;
        }

        const targetResource = await resourceService.getResourceDetails(targetResourceId);

        if (!targetResource) {
            res.status(403).json({
                message: "Not authorized or resource not found",
            });
            return;
        }

        (req as AuthenticatedRequest).resource = targetResource;

        if (role === "admin") {
            next();
            return;
        }

        const isOwner = targetResource.authors.some((el) => {
            return el.user.id === requesterUserId && (el.role === 'owner' || el.role === 'coauthor')
        });

        if (!isOwner) {
            res.status(403).json({
                message: "You do not have permission to perform this action",
            });
            return;
        }

        next();
    }

    static async canDelete(req: Request, res: Response, next: NextFunction) {
        const {id: requesterUserId, role} = (req as AuthenticatedRequest).user;

        if (role === "admin") {
            next();
            return;
        }

        if (!requesterUserId) {
            res.status(403).json({
                message: "Not authorized",
            });
            return;
        }


        const targetResourceId = req.params.resourceId;

        if (!targetResourceId) {
            res.status(403).json({
                message: "Not authorized or invalid resourceId",
            });
            return;
        }

        const targetResource = await resourceService.getResourceDetails(targetResourceId);

        if (!targetResource) {
            res.status(403).json({
                message: "Not authorized or resource not found",
            });
            return;
        }

        const isOwner = targetResource.authors.filter((el) => {
            return el.user.id === targetResourceId && el.role === 'owner'
        });

        if (!isOwner) {
            res.status(403).json({
                message: "You do not have permission to perform this action",
            });
            return;
        }

        (req as AuthenticatedRequest).resource = targetResource;

        next();
    }
}