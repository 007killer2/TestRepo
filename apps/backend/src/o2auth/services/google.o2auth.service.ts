import {AuthenticatedRequest} from "@backend/utils/utils";
import {getGoogleConfig} from "@backend/o2auth/providers/google.provider";
import * as client from "openid-client";
import {CustomError} from "@backend/utils/customError";
import {OAuthProfile} from "@backend/o2auth/o2auth.interfaces";

export interface GoogleClaims {
    sub: string;
    email?: string;
    name?: string;
    picture?: string;
}

export class GoogleO2authService {
    static async getAuthorizationUrl(req: any) {
        const googleConfig = getGoogleConfig();

        const codeVerifier =
            client.randomPKCECodeVerifier();

        const codeChallenge =
            await client.calculatePKCECodeChallenge(
                codeVerifier
            );

        const state =
            client.randomState();

        req.session.codeVerifier = codeVerifier;
        req.session.state = state;
        await new Promise(resolve => req.session.save(resolve));
        const redirectUri =
            process.env.GOOGLE_REDIRECT_URI!;

        const url = client.buildAuthorizationUrl(
            googleConfig,
            {
                redirect_uri: redirectUri,
                scope: "openid profile email",
                code_challenge: codeChallenge,
                code_challenge_method: "S256",
                state
            }
        );

        return url.href;
    }

    static async handleCallback(req: AuthenticatedRequest) {
        const config = getGoogleConfig();

        const redirectUri = process.env.GOOGLE_REDIRECT_URI!;
        console.log("SESSION ID:", req.sessionID);
        console.log("SESSION:", req.session);
        console.log("VERIFIER:", req.session?.codeVerifier);
        console.log("STATE:", req.session?.state);
        const tokens = await client.authorizationCodeGrant(
            config,
            new URL(req.originalUrl, redirectUri),
            {
                pkceCodeVerifier: req.session.codeVerifier!,

                expectedState: req.session.state!
            }
        )

        const claims = tokens.claims();

        if (!claims) {
            throw new CustomError('Google claims missing');
        }



        return this.extractProfile(claims);
    }

    static extractProfile(claims: GoogleClaims): OAuthProfile {
        return {
            provider: "google",

            providerId:
            claims.sub,

            email:
            claims.email,

            name:
            claims.name,

            avatar:
            claims.picture,
        };
    }
}