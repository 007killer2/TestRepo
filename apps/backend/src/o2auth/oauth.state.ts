import crypto from 'crypto';
import { OAuthAction, OAuthSessionEntry } from './oauth.types';

// Расширяем типы express-session
declare module 'express-session' {
    interface SessionData {
        oauth?: Record<string, OAuthSessionEntry>;
    }
}

export function createSessionEntry(params: {
    action: OAuthAction;
    codeVerifier?: string;
    userId?: string;
}): OAuthSessionEntry {
    return {
        state: crypto.randomBytes(20).toString('hex'),
        action: params.action,
        codeVerifier: params.codeVerifier,
        userId: params.userId,
    };
}

export function saveSession(req: Express.Request): Promise<void> {
    return new Promise((resolve, reject) =>
        (req as any).session.save((err: Error) => (err ? reject(err) : resolve()))
    );
}