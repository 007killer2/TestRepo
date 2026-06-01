//
//
// //https://github.com/login/oauth/authorize
//
// import * as client from "openid-client";
// import {IO2AuthProvider, TOAuthClaims} from "@backend/o2auth/o2auth.interfaces";
//
// let config: any;
//
//
// export const initGithubOAuth =
//      () => {
//         config =
//             // await client.discovery(
//             //     new URL(
//             //         "https://github.com/login/oauth/authorize"
//             //         // 'https://accounts.google.com/o/oauth2/v2/auth'
//             //     ),
//             //
//             //     process.env.GITHUB_CLIENT_ID!,
//             //
//             //     process.env.GITHUB_CLIENT_SECRET!
//             // );
//             // {
//             //     client_id: process.env.GITHUB_CLIENT_ID!,
//             //     client_secret: process.env.GITHUB_CLIENT_SECRET!,
//             //     authorization_endpoint: 'https://github.com/login/oauth/authorize',
//             //     token_endpoint: 'https://github.com/login/oauth/access_token',
//             //     userinfo_endpoint: 'https://api.github.com/user',
//             // };
//             new client.Configuration(
//                 {
//                     issuer: 'https://github.com',
//                     authorization_endpoint: 'https://github.com/login/oauth/authorize',
//                     token_endpoint:          'https://github.com/login/oauth/access_token',
//                     token_endpoint_auth_methods_supported: ['client_secret_post'],
//                 },
//                 process.env.GITHUB_CLIENT_ID!,
//                 {
//                     client_secret: process.env.GITHUB_CLIENT_SECRET!,
//                     token_endpoint_auth_method: 'client_secret_post',
//                 },
//             )
//     };
//
// export const getConfig = () => {
//
//     if (!config) {
//
//         throw new Error(
//             "Github OAuth not initialized"
//         );
//     }
//
//     return config;
// };
//
// export class GithubProvider implements IO2AuthProvider {
//     name: string = 'github';
//
//     mapClaims(claims: any): TOAuthClaims {
//         return {
//             id: claims.id,
//             email: claims.email,
//             name: claims.name,
//             avatar: claims.avatar,
//         }
//     }
//
// }

import {IOAuthProvider, OAuthProfile, OAuthSessionEntry} from "@backend/o2auth/oauth.types";
import { Request } from 'express';

export class GithubProvider implements IOAuthProvider {
    readonly name = 'github';

    async buildAuthorizationUrl({ state, redirectUri }: { state: string; redirectUri: string }) {
        const url = new URL('https://github.com/login/oauth/authorize');
        url.searchParams.set('client_id', process.env.GITHUB_CLIENT_ID!);
        url.searchParams.set('redirect_uri', redirectUri);
        url.searchParams.set('scope', 'read:user user:email');
        url.searchParams.set('state', state);

        // GitHub не поддерживает PKCE — codeVerifier не нужен
        return { url: url.href };
    }

    async fetchProfile({
                           req,
                           redirectUri,
                           session,
                       }: {
        req: any;
        redirectUri: string;
        session: OAuthSessionEntry;
    }): Promise<OAuthProfile> {
        const code = req.query.code as string;

        // 1. Получаем access token
        const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
            method: 'POST',
            headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
            body: JSON.stringify({
                client_id: process.env.GITHUB_CLIENT_ID!,
                client_secret: process.env.GITHUB_CLIENT_SECRET!,
                code,
                redirect_uri: redirectUri,
            }),
        });
        const tokenData = await tokenRes.json();
        const accessToken: string = tokenData.access_token;

        // 2. Получаем профиль
        const [userRes, emailsRes] = await Promise.all([
            fetch('https://api.github.com/user', {
                headers: { Authorization: `Bearer ${accessToken}`, Accept: 'application/vnd.github+json' },
            }),
            fetch('https://api.github.com/user/emails', {
                headers: { Authorization: `Bearer ${accessToken}`, Accept: 'application/vnd.github+json' },
            }),
        ]);

        const user = await userRes.json();
        const emails: Array<{ email: string; primary: boolean; verified: boolean }> = await emailsRes.json();
        const primaryEmail = emails.find(e => e.primary && e.verified)?.email;

        return {
            provider: 'github',
            providerId: String(user.id),
            email: primaryEmail ?? user.email,
            name: user.name ?? user.login,
            avatar: user.avatar_url,
        };
    }
}

export const githubProvider = new GithubProvider();