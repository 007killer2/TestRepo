import {z} from "zod";
import {
    DeleteSessionResponseSchema,
    GetSessionsResponseSchema,
    SessionBaseSchema, SessionListResponseSchema
} from "../../schemas/session/session.schema";


export type SessionDto = z.infer<typeof SessionBaseSchema>;

export type SessionUi = Omit<SessionDto, "userAgent" | "userId" | "refreshTokenHash"> & {
    userAgent?: any;
}

export type GetSessionsDto = z.infer<typeof GetSessionsResponseSchema>;

export type DeleteSessionResponseDto = z.infer<typeof DeleteSessionResponseSchema>;

export type SessionListResponseDto = z.infer<typeof SessionListResponseSchema>;

// export interface SessionDto {
//     sessionId: string;
//     userId: string;
//     refreshTokenHash: string;
//     expiresAt: string;
//     revoked: boolean;
//     userAgent?: string;
//     lastUsedAt: string
//     ip?: string;
//     isCurrent: boolean;
// }

// export type SessionUi = Omit<SessionDto, "userAgent" | "userId" | "refreshTokenHash"> & {
//     userAgent?: any;
// };