
export interface OAuthProfile {
    id:       string
    email:    string | null
    name:     string
    avatar:   string | null
}

export interface OAuthTokens {
    accessToken:  string
    refreshToken: string | null
    expiresAt:    Date | null
}

export interface IOAuthProvider {
    name:           string
    getAuthUrl():   string
    exchangeCode(code: string): Promise<OAuthTokens>
    getProfile(accessToken: string): Promise<OAuthProfile>
}