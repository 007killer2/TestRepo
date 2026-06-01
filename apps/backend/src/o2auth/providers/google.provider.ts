// import {IOAuthProvider, OAuthProfile, OAuthTokens} from "@backend/utils/o2auth.interfaces";
// // import { Issuer, Client, generators } from 'openid-client'
//
// import * as client from "openid-client";
// import {IO2AuthProvider, TOAuthClaims} from "@backend/o2auth/o2auth.interfaces";
//
// let googleConfig: client.Configuration;
//
// export const initGoogleOAuth =
//     async () => {
//
//         googleConfig =
//             await client.discovery(
//                 new URL(
//                     "https://accounts.google.com"
//                     // 'https://accounts.google.com/o/oauth2/v2/auth'
//                 ),
//
//                 process.env.GOOGLE_CLIENT_ID!,
//
//                 process.env.GOOGLE_CLIENT_SECRET!
//             );
//     };
//
// export const getGoogleConfig = () => {
//
//     if (!googleConfig) {
//
//         throw new Error(
//             "Google OAuth not initialized"
//         );
//     }
//
//     return googleConfig;
// };
//
// export class GoogleProvider implements IO2AuthProvider {
//     name: string = 'google';
//
//     mapClaims(claims: any): TOAuthClaims {
//         return {
//             id: claims.sub,
//             email: claims.email,
//             name: claims.name,
//             avatar: claims.picture,
//         }
//     }
//
// }
// // export class GoogleProvider  {
// //     readonly name = 'google'
// //
// //     private url: URL = new URL('https://accounts.google.com');
// //
// //
// //     public async googleConfig() {
// //         return await client.discovery(
// //             this.url,
// //             process.env.GOOGLE_CLIENT_ID!,
// //             process.env.GOOGLE_CLIENT_SECRET!
// //         )
// //     }
// //
// //     public async generateRedirectUrl() {
// //         return await client.buildAuthorizationUrl(
// //              this.googleConfig(),
// //             {
// //                 redirect_uri:
// //                     process.env.GOOGLE_REDIRECT_URI!,
// //
// //                 scope:
// //                     "openid profile email",
// //
// //                 code_challenge,
// //                 code_challenge_method: "S256",
// //             }
// //         );
// //     }
// //
// //
// //
// //     // async getAuthUrl(state: string): Promise<string> {
// //     //     const client = await this.getClient()
// //     //
// //     //     return client.authorizationUrl({
// //     //         scope:                  'openid email profile',
// //     //         state,
// //     //         code_challenge_method:  'S256',
// //     //         code_challenge:         generators.codeChallenge(state), // PKCE
// //     //     })
// //     // }
// //     //
// //     // async exchangeCode(code: string, codeVerifier?: string): Promise<OAuthTokens> {
// //     //     const client = await this.getClient()
// //     //
// //     //     const tokenSet = await client.callback(
// //     //         process.env.GOOGLE_CALLBACK_URL!,
// //     //         { code },
// //     //         { code_verifier: codeVerifier }
// //     //     )
// //     //
// //     //     return {
// //     //         accessToken:  tokenSet.access_token!,
// //     //         refreshToken: tokenSet.refresh_token ?? null,
// //     //         expiresAt:    tokenSet.expires_at
// //     //             ? new Date(tokenSet.expires_at * 1000)
// //     //             : null,
// //     //     }
// //     // }
// //     //
// //     // async getProfile(accessToken: string): Promise<OAuthProfile> {
// //     //     const client = await this.getClient()
// //     //
// //     //     // openid-client использует userinfo endpoint из discovery
// //     //     const userinfo = await client.userinfo(accessToken)
// //     //
// //     //     return {
// //     //         id:     userinfo.sub,
// //     //         email:  userinfo.email ?? null,
// //     //         name:   (userinfo.name as string) ?? (userinfo.given_name as string) ?? 'User',
// //     //         avatar: (userinfo.picture as string) ?? null,
// //     //     }
// //     // }
// // }

import * as client from 'openid-client';

import { Request } from 'express';
import {IOAuthProvider, OAuthProfile, OAuthSessionEntry} from "@backend/o2auth/oauth.types";

export class GoogleProvider implements IOAuthProvider {
    readonly name = 'google';
    private config!: client.Configuration;

    async init(): Promise<void> {
        this.config = await client.discovery(
            new URL('https://accounts.google.com'),
            process.env.GOOGLE_CLIENT_ID!,
            process.env.GOOGLE_CLIENT_SECRET!
        );
    }

    async buildAuthorizationUrl({ state, redirectUri }: { state: string; redirectUri: string }) {
        const codeVerifier = client.randomPKCECodeVerifier();
        const codeChallenge = await client.calculatePKCECodeChallenge(codeVerifier);

        const url = client.buildAuthorizationUrl(this.config, {
            redirect_uri: redirectUri,
            scope: 'openid profile email',
            code_challenge: codeChallenge,
            code_challenge_method: 'S256',
            state,
            prompt: 'select_account',
        });

        return { url: url.href, codeVerifier };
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
        const tokens = await client.authorizationCodeGrant(
            this.config,
            new URL(req.originalUrl, redirectUri),
            {
                pkceCodeVerifier: session.codeVerifier!,
                expectedState: session.state,
            }
        );

        const claims = tokens.claims();
        if (!claims) throw new Error('Google: missing claims');

        return {
            provider: 'google',
            providerId: claims.sub,
            email: claims.email as string | undefined,
            name: claims.name as string | undefined,
            avatar: claims.picture as string | undefined,
        };
    }
}

export const googleProvider = new GoogleProvider();