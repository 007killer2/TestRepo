import {IO2AuthProvider} from "@backend/o2auth/o2auth.interfaces";
import {GoogleProvider} from "@backend/o2auth/providers/google.provider";
import {GithubProvider} from "@backend/o2auth/providers/github.provider";


export class OAAuthProviderRegistry {
    private static providers = new Map<string, IO2AuthProvider>([
        ["google", new GoogleProvider()],
        ["github", new GithubProvider()],
    ]);

    static get(name: string): IO2AuthProvider {
        const provider = this.providers.get(name);

        if (!provider) {
            throw new Error(`OAuth provider ${name} not found`);
        }

        return provider;
    }
}