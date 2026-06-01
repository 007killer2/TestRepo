import {REFRESH_TOKEN_EXPIRES_IN_LONG, REFRESH_TOKEN_EXPIRES_IN_SHORT} from "@backend/config/jwt";


export const SESSION_TTL_MAP = {
    short: REFRESH_TOKEN_EXPIRES_IN_SHORT,
    long: REFRESH_TOKEN_EXPIRES_IN_LONG
} as const;

export type SessionTtlType = keyof typeof SESSION_TTL_MAP;