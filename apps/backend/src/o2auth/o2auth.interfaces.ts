
export interface OAuthProfile {
    provider: "google" | "github" | "discord";

    providerId: string;

    email?: string;

    name?: string;

    avatar?: string;
}

export type TOAuthClaims = {
    id: string;
    email?: string;
    name?: string;
    avatar?: string;
};

export interface IO2AuthProvider {
    name: string;

    mapClaims(claims: any): TOAuthClaims;
}