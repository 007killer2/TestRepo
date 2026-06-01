import {EnumUserRole} from "@repo/shared";

export type RefreshTokenPayload = {
    id: string;
    sessionId: string;
    role: EnumUserRole;
}

export type AccessTokenPayload = {
    id: string;
    sessionId: string;
    role: EnumUserRole;
}