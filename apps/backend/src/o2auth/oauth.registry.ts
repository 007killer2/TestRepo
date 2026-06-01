import {IOAuthProvider} from "@backend/o2auth/oauth.types";
import {googleProvider} from "@backend/o2auth/providers/google.provider";
import {githubProvider} from "@backend/o2auth/providers/github.provider";
import {discordProvider} from "@backend/o2auth/providers/discord.provider";

class OAuthRegistry {
    private providers = new Map<string, IOAuthProvider>();

    register(provider: IOAuthProvider): this {
        this.providers.set(provider.name, provider);
        return this;
    }

    get(name: string): IOAuthProvider {
        const provider = this.providers.get(name);
        if (!provider) throw new Error(`OAuth provider "${name}" is not registered`);
        return provider;
    }

    // Инициализируем провайдеры, у которых есть метод init() (напр. Google требует discovery)
    async initAll(): Promise<void> {
        for (const provider of this.providers.values()) {
            if ('init' in provider && typeof (provider as any).init === 'function') {
                try {
                    await (provider as any).init();
                } catch (e) {
                    console.error(e);
                }
            }
        }
    }
}

export const oauthRegistry = new OAuthRegistry()
    .register(googleProvider)
    .register(githubProvider)
    .register(discordProvider)
; // ← добавить новый провайдер — одна строка