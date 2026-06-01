import {OAuthProfile} from "@backend/o2auth/oauth.types";
import {IUserEntity} from "@backend/database/types/user.interface";
import {UserModel} from "@backend/database/models";
import {CustomError} from "@backend/utils/customError";

export class OAuthService {
    /**
     * Регистрация или вход через OAuth.
     * Стратегия:
     *   1. Ищем по provider+providerId → логиним
     *   2. Ищем по email → линкуем провайдера и логиним
     *   3. Создаём нового пользователя
     */
    static async loginOrRegister(profile: OAuthProfile): Promise<IUserEntity> {
        const { provider, providerId, email, name, avatar } = profile;

        // 1. Поиск по провайдеру
        let user = await UserModel.findOne({
            oauth: { $elemMatch: { provider, providerId } },
        });

        if (user) return user;

        // 2. Поиск по email — линкуем провайдера к существующему аккаунту
        if (email) {
            user = await UserModel.findOne({ email: email.toLowerCase() });

            if (user) {
                const alreadyLinked = user.oauth?.some(p => p.provider === provider);
                if (!alreadyLinked) {
                    user.oauth.push({ provider, providerId });
                    await user.save();
                }
                return user;
            }
        }

        // 3. Создаём нового пользователя
        user = await UserModel.create({
            email: email?.toLowerCase(),
            username: name ?? email?.split('@')[0] ?? 'User',
            avatar,
            role: 'user',
            oauth: [{ provider, providerId }],
        });

        return user;
    }

    /**
     * Привязка провайдера к существующему аккаунту.
     */
    static async link(userId: string, profile: OAuthProfile): Promise<IUserEntity> {
        // Проверяем, не привязан ли уже этот аккаунт провайдера к другому пользователю
        const takenByAnother = await UserModel.findOne({
            _id: { $ne: userId },
            oauth: { $elemMatch: { provider: profile.provider, providerId: profile.providerId } },
        });

        if (takenByAnother) {
            throw new CustomError('This account is already linked to another user', 409);
        }

        const user = await UserModel.findById(userId);
        if (!user) throw new CustomError('User not found', 404);

        const alreadyLinked = user.oauth?.some(p => p.provider === profile.provider);
        if (alreadyLinked) throw new CustomError(`${profile.provider} is already linked`, 409);

        user.oauth.push({ provider: profile.provider, providerId: profile.providerId });
        await user.save();

        return user;
    }

    /**
     * Отвязка провайдера.
     * Нельзя отвязать, если это последний способ входа (нет пароля и нет других провайдеров).
     */
    static async unlink(userId: string, provider: string): Promise<IUserEntity> {
        const user = await UserModel.findById(userId).select('+passwordHash');
        if (!user) throw new CustomError('User not found', 404);

        const hasPassword = !!user.passwordHash;
        const remainingOAuth = (user.oauth ?? []).filter(p => p.provider !== provider);

        if (!hasPassword && remainingOAuth.length === 0) {
            throw new CustomError('Cannot unlink the last login method. Set a password first.', 400);
        }

        user.oauth = remainingOAuth as typeof user.oauth;
        await user.save();

        return user;
    }
}