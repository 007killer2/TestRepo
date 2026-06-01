import {Request, Response, NextFunction} from "express";
import jwt from "jsonwebtoken";
import {SessionModel} from "@backend/database/models";
import {AuthenticatedRequest} from "@backend/utils/utils";
import {EnumUserRole} from "@repo/shared";
import {AccessTokenPayload} from "@backend/types";


export const authGuard = async (req: Request, res: Response, next: NextFunction) => {
    const bearerToken =
        req.headers.authorization?.startsWith("Bearer ")
            ? req.headers.authorization.split(" ")[1]
            : null;

    const cookieToken =
        req.cookies?.accessToken;

    const accessToken =
        bearerToken || cookieToken;

    if (!accessToken) {
        res.status(401).json({
            message: "Authorization token is missing"
        });
        return;
    }

    try {
        const decoded = jwt.verify(
            accessToken,
            process.env.JWT_SECRET as string
        ) as AccessTokenPayload;

        const session = await SessionModel.findOne({
            userId: decoded.id,
            sessionId: decoded.sessionId
        });

        if (!session || session.revoked) {
            return res.status(401).json({
                message: "Session revoked"
            });
        }

        await SessionModel.updateOne(
            { _id: session._id },
            { $set: { lastUsedAt: new Date() } }
        );

        (req as AuthenticatedRequest).user = decoded;

        next();

    } catch {
        res.status(401).json({
            message: "Invalid or expired access token"
        });
    }
}