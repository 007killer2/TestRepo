import { Request, Response } from 'express';
import {AuthenticatedRequest, catchAsync} from "@backend/utils/utils";
import {oauthRegistry} from "@backend/o2auth/oauth.registry";
import {createSessionEntry, saveSession} from "@backend/o2auth/oauth.state";
import {CustomError} from "@backend/utils/customError";
import {OAuthService} from "@backend/o2auth/oauth.service";
import {AuthService} from "@backend/services/auth.service";

const FRONTEND_URL = process.env.FRONTEND_URL ?? 'http://localhost:3001';

function getRedirectUri(req: Request, providerName: string): string {
    const appUrl = process.env.APP_URL ?? `${req.protocol}://${req.get('host')}`;
    return `${appUrl}/api/auth/oauth/${providerName}/callback`;
}

export class OAuthController {
    /**
     * GET /api/auth/oauth/:provider
     * Инициация входа / регистрации
     */
    login = catchAsync(async (req: Request, res: Response) => {
        const { provider: providerName } = req.params;
        const provider = oauthRegistry.get(providerName);
        const redirectUri = getRedirectUri(req, providerName);

        const entry = createSessionEntry({ action: 'login' });
        const { url, codeVerifier } = await provider.buildAuthorizationUrl({
            state: entry.state,
            redirectUri,
        });

        req.session.oauth = req.session.oauth ?? {};
        req.session.oauth[providerName] = { ...entry, codeVerifier };
        await saveSession(req);

        res.redirect(url);
    });

    /**
     * GET /api/auth/oauth/:provider/connect   (requires auth middleware)
     * Привязка провайдера к аккаунту
     */
    connect = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
        const { provider: providerName } = req.params;
        const provider = oauthRegistry.get(providerName);
        const redirectUri = getRedirectUri(req, providerName);

        const entry = createSessionEntry({ action: 'connect', userId: req.user.id });
        const { url, codeVerifier } = await provider.buildAuthorizationUrl({
            state: entry.state,
            redirectUri,
        });

        req.session.oauth = req.session.oauth ?? {};
        req.session.oauth[providerName] = { ...entry, codeVerifier };
        await saveSession(req);

        res.redirect(url);
    });

    /**
     * GET /api/auth/oauth/:provider/callback
     * Единый обработчик для всех провайдеров
     */
    callback = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
        const { provider: providerName } = req.params;
        const provider = oauthRegistry.get(providerName);
        const redirectUri = getRedirectUri(req, providerName);

        // ── 1. Достаём session entry ──────────────────────────────────────
        const sessionEntry = req.session.oauth?.[providerName];

        if (!sessionEntry) {
            throw new CustomError('OAuth session expired. Please try again.', 400);
        }

        // ── 2. Проверяем state (защита от CSRF) ──────────────────────────
        const returnedState = req.query.state as string;
        if (!returnedState || returnedState !== sessionEntry.state) {
            throw new CustomError('Invalid OAuth state', 400);
        }

        // ── 3. Чистим session ────────────────────────────────────────────
        delete req.session.oauth![providerName];

        // ── 4. Получаем профиль от провайдера ────────────────────────────
        const profile = await provider.fetchProfile({ req, redirectUri, session: sessionEntry });

        // ── 5. Действие: connect или login ───────────────────────────────
        if (sessionEntry.action === 'connect') {
            if (!sessionEntry.userId) throw new CustomError('Missing userId for connect action', 400);

            await OAuthService.link(sessionEntry.userId, profile);
            return res.redirect(`${FRONTEND_URL}/settings/connections?linked=${providerName}`);
        }

        // login / register
        const user = await OAuthService.loginOrRegister(profile);

        const session = await AuthService.issueSession({ user, rememberMe: true, req });

        res.cookie('refreshToken', session.refreshToken, {
            httpOnly: true,
            sameSite: 'lax',
            secure: process.env.NODE_ENV === 'production',
            path: '/',
            maxAge: session.refreshTtl,
        });

        res.redirect(FRONTEND_URL);
    });

    /**
     * DELETE /api/auth/oauth/:provider   (requires auth middleware)
     * Отвязка провайдера
     */
    unlink = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
        const { provider } = req.params;
        await OAuthService.unlink(req.user.id, provider);
        res.json({ message: `${provider} unlinked successfully` });
    });
}

export const oauthController = new OAuthController();