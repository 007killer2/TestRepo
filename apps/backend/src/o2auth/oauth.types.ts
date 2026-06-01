import {AuthenticatedRequest} from "@backend/utils/utils";

export type OAuthAction = 'login' | 'connect';

export interface OAuthProfile {
    provider: string;
    providerId: string;
    email?: string;
    name?: string;
    avatar?: string;
}

// Хранится в req.session.oauth[providerName]
export interface OAuthSessionEntry {
    state: string;
    action: OAuthAction;
    codeVerifier?: string; // только для PKCE-провайдеров
    userId?: string;       // только для action === 'connect'
}

export interface IOAuthProvider {
    readonly name: string;

    /**
     * Строит URL редиректа на провайдера.
     * Возвращает url и, если нужен PKCE, codeVerifier для сохранения в сессии.
     */
    buildAuthorizationUrl(params: {
        state: string;
        redirectUri: string;
    }): Promise<{ url: string; codeVerifier?: string }>;

    /**
     * Обменивает код из callback на профиль пользователя.
     */
    fetchProfile(params: {
        req: AuthenticatedRequest;
        redirectUri: string;
        session: OAuthSessionEntry;
    }): Promise<OAuthProfile>;
}