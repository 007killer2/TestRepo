import {z} from "zod";
import {PaginatedResponseSchema} from "../common/common.schema";


export const SessionBaseSchema = z.object({
    sessionId: z.string(),
    userAgent: z.string().nullable().optional(),
    ip: z.string().nullable().optional(),
    lastUsedAt: z.coerce.date().transform((val) => val.toISOString()),//z.coerce.date(), // Автоматически превратит Date в ISO string при валидации
    expiresAt: z.coerce.date().transform((val) => val.toISOString()),
    ttlType: z.enum(Object.values(["short", "long"]) as [string, ...string[]]),
    revoked: z.boolean(),
    isCurrent: z.boolean(),
    createdAt: z.coerce.date().transform((val) => val.toISOString()),
    updatedAt: z.coerce.date().transform((val) => val.toISOString()),
});


export const InternalSessionSchema = SessionBaseSchema.extend({
    userId: z.string(),
    refreshTokenHash: z.string(),
});

export const GetSessionsResponseSchema = z.object({
    data: z.array(SessionBaseSchema)
});

export const DeleteSessionResponseSchema = z.object({
    message: z.string(),
    sessionId: z.string()
});


export const SessionListResponseSchema = PaginatedResponseSchema(SessionBaseSchema);