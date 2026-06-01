import {z} from "zod";
import {Types, Document} from "mongoose";
import {SessionBaseSchema} from "@repo/shared";


export interface ISession {
    sessionId: string;
    userId: Types.ObjectId;
    refreshTokenHash: string;
    expiresAt: Date;
    revoked: boolean;
    userAgent?: string;
    lastUsedAt?: Date
    ip?: string;
    ttlType: "short" | "long";
}

export interface ISessionDoc extends ISession, Document {
    _id: Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

type RawSessionData = z.infer<typeof SessionBaseSchema>;

export type ISessionEntity = RawSessionData & {
    _id: Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}
