import {IOAuthProvider, OAuthProfile, OAuthSessionEntry} from "@backend/o2auth/oauth.types";

export class DiscordProvider implements IOAuthProvider {
    readonly name = 'discord';

    //https://discord.com/oauth2/authorize?client_id=1507616000013500577&response_type=code&redirect_uri=http%3A%2F%2Flocalhost%3A3001%2Fapi%2Fusers%2Fauth%2Fdiscord%2Fcallback&scope=identify+openid+email
    async buildAuthorizationUrl({ state, redirectUri }: { state: string; redirectUri: string }) {
        const url = new URL('https://discord.com/oauth2/authorize');
        url.searchParams.set('client_id', process.env.DISCORD_CLIENT_ID!);
        url.searchParams.set('redirect_uri', redirectUri);
        url.searchParams.set('response_type', 'code');
        url.searchParams.set('scope', 'identify email');
        url.searchParams.set('state', state);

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

        const tokenRes = await fetch('https://discord.com/api/oauth2/token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
                client_id: process.env.DISCORD_CLIENT_ID!,
                client_secret: process.env.DISCORD_CLIENT_SECRET!,
                grant_type: 'authorization_code',
                code,
                redirect_uri: redirectUri,
            }),
        });
        const { access_token } = await tokenRes.json();

        const userRes = await fetch('https://discord.com/api/users/@me', {
            headers: { Authorization: `Bearer ${access_token}` },
        });
        const user = await userRes.json();

        return {
            provider: 'discord',
            providerId: user.id,
            email: user.email,
            name: user.global_name ?? user.username,
            avatar: user.avatar
                ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png`
                : undefined,
        };
    }
}

export const discordProvider = new DiscordProvider();