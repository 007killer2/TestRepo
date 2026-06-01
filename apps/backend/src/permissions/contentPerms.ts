import {Request, Response, NextFunction} from "express";
import {AuthenticatedRequest} from "@backend/utils/utils";
import ContentModel from "@backend/database/models/content.model";

export class ContentPerms {

    static async canEdit(req: Request, res: Response, next: NextFunction) {
        const { id: requesterUserId, role } = (req as AuthenticatedRequest).user

        if (role === "admin") {
            next();
            return;
        }

        const contentId = req.params.id
        if (!contentId) {
            res.status(400).json({ message: 'Content ID is required' })
            return
        }

        // Один запрос — сразу с авторами ресурса
        const content = await ContentModel
            .findById(contentId)
            .populate<{ resourceId: { authors: { user: { id: string }; role: string }[] } }>(
                { path: 'resourceId', select: 'authors' }
            )

        if (!content) {
            res.status(404).json({ message: 'Content not found' })
            return
        }

        const isAuthor = content.resourceId?.authors?.some(
            el => el.user.id === requesterUserId &&
                (el.role === 'owner' || el.role === 'coauthor')
        )

        if (!isAuthor) {
            res.status(403).json({ message: 'You do not have permission to perform this action' })
            return
        }

        (req as AuthenticatedRequest).content = content;

        next();

    }

    static async canDelete(req: Request, res: Response, next: NextFunction) {
        const { id: requesterUserId, role } = (req as AuthenticatedRequest).user

        if (role === "admin") {
            next();
            return;
        }

        const contentId = req.params.id
        if (!contentId) {
            res.status(400).json({ message: 'Content ID is required' })
            return
        }

        // Один запрос — сразу с авторами ресурса
        const content = await ContentModel
            .findById(contentId)
            .populate<{ resourceId: { authors: { user: { id: string }; role: string }[] } }>(
                { path: 'resourceId', select: 'authors' }
            )

        if (!content) {
            res.status(404).json({ message: 'Content not found' })
            return
        }

        const isAuthor = content.resourceId?.authors?.some(
            el => el.user.id === requesterUserId &&
                el.role === 'owner'
        )

        if (!isAuthor) {
            res.status(403).json({ message: 'You do not have permission to perform this action' })
            return
        }

        (req as AuthenticatedRequest).content = content;

        next();

    }
}