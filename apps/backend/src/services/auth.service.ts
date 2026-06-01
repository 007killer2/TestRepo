import {TokensService} from "@backend/services/tokens.service";
import {CustomError} from "@backend/utils/customError";
import {SessionModel, UserModel} from "@backend/database/models";
import {comparePasswords, generateAccessToken, generateRefreshToken, signO2AuthState} from "@backend/utils/utils";
import {SESSION_TTL_MAP} from "@backend/config/config";
import jwt from "jsonwebtoken";
import * as argon2 from "argon2";
import crypto from 'crypto';
import {IUserEntity} from "@backend/database/types/user.interface";
import {OAuthProfile} from "@backend/o2auth/o2auth.interfaces";
import {AccessTokenPayload, RefreshTokenPayload} from "@backend/types";

export class AuthService {

    static async issueSession(params: {
        user: any,
        rememberMe: boolean,
        req: any
    }) {
        const {user, rememberMe, req} = params;
        const sessionId = crypto.randomUUID();

        const accessToken = generateAccessToken({
            id: user._id,
            sessionId,
            role: user.role
        });

        const refreshToken = generateRefreshToken({
            id: user._id,
            sessionId,
            role: user.role
        }, rememberMe);

        const refreshTokenHash = await argon2.hash(refreshToken);

        const ttlType = rememberMe ? "long" : "short";
        const refreshTtl = SESSION_TTL_MAP[ttlType];

        await SessionModel.create({
            sessionId,
            userId: user._id,
            refreshTokenHash,
            ttlType,
            expiresAt: new Date(Date.now() + refreshTtl),
            lastUsedAt: new Date(),
            revoked: false,
            userAgent: req.headers["user-agent"],
            ip: req.ip,
        });

        return {
            accessToken,
            refreshToken,
            sessionId,
            refreshTtl,
        };
    }

    static async loginLocal(params: {
        usernameOrEmail: string,
        password: string,
        rememberMe: boolean,
        req: any
    }) {
        const {usernameOrEmail, password, rememberMe, req} = params;
        const filter = {
            $or: [
                {email: usernameOrEmail.toLowerCase()},
                {username: usernameOrEmail}
            ]
        };
        const user = await UserModel.findOne(filter).select('+passwordHash').lean().exec() as IUserEntity | null;
        if (!user) {
            throw new CustomError("Invalid username or password");
        }

        if (!user.passwordHash) {
            throw new CustomError("Account uses OAuth login");
        }

        const isValid = await comparePasswords(password, user.passwordHash);

        if (!isValid) {
            throw new CustomError("Invalid username or password");
        }

        const session = await this.issueSession({
            user,
            rememberMe,
            req
        });

        return {
            user,
            ...session,
        }
    }


    static async refreshSession(params: {
        refreshToken: string;
        req: any;
    }) {
        const {refreshToken, req} = params;

        let decoded: RefreshTokenPayload;

        try {
            decoded = jwt.verify(refreshToken, process.env.JWT_SECRET as string) as RefreshTokenPayload;
        } catch {
            throw new CustomError("Invalid refresh token");
        }
        const {id: userId, sessionId, role} = decoded;

        const session  = await SessionModel.findOne({
            userId,
            sessionId
        });

        if (!session || session.revoked) {
            throw new Error("Invalid session");
        }

        if (session.expiresAt < new Date()) {
            throw new Error("Session expired");
        }

        const isValid = await argon2.verify(session.refreshTokenHash, refreshToken);
        if (!isValid) {
            session.revoked = true;
            await session.save();
            throw new Error("Refresh reuse detected");
        }

        const newRefreshToken = TokensService.generateRefreshToken({ id: userId, sessionId, role }, Boolean(session.ttlType === "long"));
        const refreshTtl = SESSION_TTL_MAP[session.ttlType];
        session.expiresAt = new Date(Date.now() + refreshTtl);
        session.lastUsedAt = new Date();
        session.refreshTokenHash = await argon2.hash(newRefreshToken);
        await session.save();

        const accessToken =
            TokensService.generateAccessToken({
                id: userId,
                sessionId,
                role,
            });

        return {
            accessToken,
            refreshToken: newRefreshToken,
            sessionId,
            refreshTtl
        };

    }

    static async logout(refreshToken: string) {
        if (!refreshToken) {
            throw new CustomError('No refresh token provided');
        }

        let decoded: AccessTokenPayload;

        try {
            decoded = jwt.verify(
                refreshToken,
                process.env.JWT_SECRET as string
            ) as AccessTokenPayload;
        } catch {
            throw new CustomError('Invalid refresh token');
        }

        await this.revokeSession(decoded.sessionId, decoded.id);

        return {
            userId: decoded.id,
            sessionId: decoded.sessionId,
            role: decoded.role,
        };
    }


    static async revokeSession(sessionId: string, userId: string) {
        return SessionModel.updateOne(
            { userId, sessionId },
            { revoked: true }
        );
    }

}