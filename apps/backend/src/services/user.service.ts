import {FilterQuery, SortOrder} from "mongoose";
import {
    CreateUserPersistenceDto,
    EnumUserRole, MiddleUserSchema, SessionBaseSchema, SessionListResponseDto,
    SignUpRequestDto,
    UpdateUserPersistenceDto, UpdateUserRequestDto,
    UserListResponseDto,
    UserSchema
} from "@repo/shared";
import {userRepository} from "@backend/services/index";
import {IModDoc, IUserDoc} from "@backend/database/types";
import {escapeRegex, isValidObjectId} from "@backend/utils/utils";
import {logger} from "@backend/app";
import {CustomError} from "@backend/utils/customError";
import {ModModel} from "@backend/database/models";
import {IResourceEntity} from "@backend/database/types/resource.interface";
import {data} from "@backend/discord/getOSContextnMenu";

export class UserService {
    private readonly repository = userRepository;

    public async getStats() {
        return await this.repository.getStats();
    }

    async getAll(query: { page?: number; limit?: number, search?: string, orderBy?: string, role?: string }) {
        const page = query.page || 1;
        const limit = query.limit || 20;
        const skip = (page - 1) * limit;

        const filter: FilterQuery<IUserDoc> = {};
        const sort: Record<string, SortOrder> = {};
        if (query.orderBy && query.orderBy !== 'default') {
            const [field, order] = query.orderBy.split('_'); // price_asc

            const direction = order === 'asc' ? 1 : -1;

            sort[field] = direction;
        }
        if (query.search) {
            const search = escapeRegex(query.search)

            filter.username = { $regex: search, $options: 'i' }

        }
        if (query.role && !query.role.includes('all')) filter.role = query.role;

        const { items, total } = await this.repository.findAll(filter, skip, limit, sort);

        // Маппим каждый элемент через облегченную схему (для каталога)
        const validatedItems = items.map(item => MiddleUserSchema.parse(item));

        const data: UserListResponseDto = {
            items: validatedItems,
            meta: {
                total: total,
                page: page,
                pages: Math.ceil(total / limit),
                limit: limit
            }
        };
        return data;
    }

    async getByUsernameOrEmail(username?: string, email?: string) {
        const conditions = [];

        if (email) {
            conditions.push({ email: email.toLowerCase() });
        }

        if (username) {
            conditions.push({ username });
        }

        if (conditions.length === 0) {
            return null; // или можно выбросить ошибку
        }

        return this.repository.findOne({
            $or: conditions
        });
    }

    async getById(userId: string) {
        isValidObjectId(userId);
        return this.repository.findByIdProjection(userId);
    }

    async getPrivateById(userId: string) {
        isValidObjectId(userId);
        return this.repository.findPrivateByIdProjection(userId);
    }

    async getByUsername(username: string) {
        return this.repository.findByUsername(username);
    }

    async getByEmail(email: string) {
        return this.repository.findByEmail(email);
    }

    async getForAuth(usernameOrEmail: string) {
        return this.repository.findForAuth(usernameOrEmail);
    }

    async getOrCreateOAuthUser(data: {
        provider: string;
        providerId: string;
        email?: string;
        name?: string;
        avatar?: string;
    }) {
        const user = await this.repository.findOne({
            "oauth.provider": data.provider,
            "oauth.providerId": data.providerId,
        });
        if (!user) {
            const createdUser = await this.repository.create({
                password: "",
                email: data.email!,
                username: data.name!,
                avatar: data.avatar,
                oauth: [{
                    provider: data.provider,
                    providerId: data.providerId,
                }],
                role: "user"
            });

            return createdUser;
        }

        return user;
    }

    async create(dto: CreateUserPersistenceDto) {
        const createdUser = await this.repository.create({
            username: dto.username,
            avatar: dto.avatar ?? '',
            password: dto.password,
            // links: dto.links ?? [],

            role: dto.role ?? EnumUserRole.USER,
            oauth: []
            // email: dto.email ?? "",
            // password: dto.password,
            // bio: dto.bio ?? ''
        });
        return createdUser;
    }

    async register(dto: SignUpRequestDto) {
        const registeredUser = await this.repository.register(dto);

        return registeredUser;
    }


    async delete(userId: string, forceDelete: boolean = false) {
        const user = await this.repository.findById(userId);
        if (!user) {
            void logger.error(`User with ID ${userId} not found`, `UserService/delete`);
            throw new CustomError(
                `User with ID ${userId} not found`,
                404
            );
        }
        // Проверяем, есть ли связанные моды
        // if (user.mods.length > 0) {
        //
        //     if (forceDelete) {
        //         // Удаляем связанные моды
        //         for (const modId of user.mods) {
        //             await this.removeMod(userId, modId.toString());
        //         }
        //     } else {
        //         void logger.error(`User [${user.username}] with ID ${userId} has linked mods and cannot be deleted`, `UserService/delete`);
        //         throw new CustomError(`User [${user.username}] with ID ${userId} has linked mods and cannot be deleted`, 400);
        //     }
        // }

        await this.repository.delete(userId);
        return user;
    }

    async update(userId: string, updateUserDto: UpdateUserPersistenceDto) {
        const targetUser = await this.repository.findById(userId);
        if (!targetUser) {
            void logger.error(`User with Id: ${userId} not found.`, `UserService/update`);
            throw new CustomError(`User with Id: ${userId} not found.`, 404);
        }

        // 1. Отфильтровать undefined/null
        const updatedData = Object.fromEntries(
            Object.entries(updateUserDto).filter(([_, v]) => v != null)
        ) as Partial<UpdateUserPersistenceDto>;

        // 2. Работаем только если mods переданы
        // if (updatedData.mods) {
        //     const currentMods = targetUser.mods.map((m) => m.toString());   // существующие у юзера
        //     const newMods = updatedData.mods.map((id) => id.toString());    // новые из фронта
        //
        //     // 3. Вычисляем разницу множеств
        //     const modsToAdd = newMods.filter((id) => !currentMods.includes(id));
        //     const modsToRemove = currentMods.filter((id) => !newMods.includes(id));
        //
        //     // console.log("modsToAdd: ", modsToAdd);
        //     // console.log("modsToRemove: ", modsToRemove);
        //     void logger.info(`modsToAdd: `, "UserService/update", modsToAdd);
        //     void logger.info(`modsToRemove: `, "UserService/update", modsToRemove);
        //     // 4. Синхронизируем
        //     for (const modId of modsToAdd) {
        //         await this.addMod(userId, {modId: modId, role: EnumModRole.OWNER});
        //     }
        //
        //     for (const modId of modsToRemove) {
        //         await this.removeMod(userId, modId);
        //     }
        //
        //     updatedData.mods = newMods.map((id) => new Types.ObjectId(id)) as any;
        // }

        return this.repository.update(userId, updatedData);

    }

    //Готово
    async updateUsername(userId: string, dto: UpdateUserRequestDto['username']) {
        return this.repository.update(userId, { username: dto });
    }

    //Готово
    async updateAvatar(userId: string, avatarUrl: string) {
        return this.repository.update(userId, { avatar: avatarUrl });
    }

    async updateRole(userId: string, dto: UpdateUserRequestDto['role']) {
        return this.repository.update(userId, { role: dto });
    }

    async updateLinks(userId: string, links: UpdateUserRequestDto['links']) {
        const user = await this.repository.findById(userId, [], false);

        if (!user) {
            void logger.error(`User with ID ${userId} not found`, `UserService/updateLinks`);
            throw new CustomError(`User with ID ${userId} not found`, 404);
        }

        const types = (links ?? []).map(l => l.type);
        const hasDuplicates = new Set(types).size !== types.length;

        if (hasDuplicates) {
            throw new CustomError(`Duplicate link types are not allowed`, 400);
        }

        //TODO: NEED FIX
        // user.links = links;

        // await user.save();


        return user.links;
    }

    async getMods(userId: string) {
        const mods: IModDoc[] = await ModModel.find({ authors: userId })
            .orFail(new CustomError(`No mods found for user with ID ${userId}`, 404))
            .exec();
        return mods;
    }
    
    async getAllUserSessions(query: {page?: number; limit?: number; userId?: string, revoke?: string}, currentSessionId: string) {
        const page = query.page || 1;
        const limit = query.limit || 20;
        const skip = (page - 1) * limit;

        const filter: FilterQuery<IResourceEntity> = {};

        if (query.revoke) filter.revoke = query.revoke;
        if (query.userId) {
            filter['userId'] = query.userId;
        }
        const { items, total } = await this.repository.findAllUserSessions(filter, skip, limit);

        // Маппим каждый элемент через облегченную схему (для каталога)
       // const validatedItems = items.map(item => SessionBaseSchema.parse(item));
        const validatedItems = items.map(s => {
            console.log(s.sessionId === currentSessionId);
            return SessionBaseSchema.parse({
                ...s,
                isCurrent: s.sessionId === currentSessionId,
                // Zod сам приведет типы, если схема настроена через z.coerce
            });
        });
        const data: SessionListResponseDto = {
            items: validatedItems,
            meta: {
                total: total,
                page: page,
                pages: Math.ceil(total / limit),
                limit: limit
            }
        };
        return data;
    }

    // async addMod(userId: string, data: UserModDto) {
    //     if (!mongoose.Types.ObjectId.isValid(data.modId)) {
    //         throw new CustomError(`Invalid ObjectId received: ${data.modId}. Check if you are passing 'modId' (slug) instead of '_id'`, 400);
    //     }
    //     const user = await this.repository.findById(userId, undefined, false);
    //     const mod = await this.modRepository.findOne({_id: data.modId});
    //     if (!user) {
    //         void logger.error(`User with ID ${userId} not found`, `UserService/addMod`);
    //         throw new CustomError(
    //             `User with ID ${userId} not found`,
    //             404
    //         );
    //     }
    //
    //     if (!mod) {
    //         void logger.error(`Mod with ID ${data.modId} not found`, `UserService/addMod`);
    //         throw new CustomError(
    //             `Mod with ID ${data.modId} not found`,
    //             404
    //         )
    //     }
    //
    //     const isModInUser = user.mods.some(m => m.modId.toString() === data.modId);
    //     if (isModInUser) {
    //         void logger.info(`Mod with ID ${data.modId} is already linked to user ${userId}`, `UserService/addMod`);
    //         throw new CustomError(`Mod with ID ${data.modId} is already linked to user ${userId}`, 400);
    //     }
    //
    //     const isUserInMod = mod.authors.some(a => a.userId.toString() === userId);
    //     if (isUserInMod) {
    //         void logger.info(`User with ID ${userId} is already linked to mod ${data.modId}`, `UserService/addMod`);
    //         throw new CustomError(`User with ID ${userId} is already linked to mod ${data.modId}`, 400);
    //     }
    //
    //     user.mods.push({
    //         modId: mod._id.toString(),
    //         role: data.role
    //     });
    //
    //     mod.authors.push({
    //         userId: user._id,
    //         role: data.role
    //     });
    //
    //     console.log('User mods before save:', printObject(user.mods));
    //     await user.save();
    //     console.log('Mod users before save:', printObject(mod.authors));
    //     await mod.save();
    //
    //
    //     return { userId, modId: data.modId, role: data.role, linked: true };
    // }
    //
    // async removeMod(userId: string, modId: string) {
    //     const user = await this.repository.findById(userId, undefined, false);
    //     const mod = await this.modRepository.findById(modId);
    //
    //     if (!user || !mod) {
    //         void logger.error(`User or Mod not found for removal`, `UserService/removeMod`);
    //         throw new CustomError(`Entity not found`, 404);
    //     }
    //
    //     // 1. Проверяем, существует ли связь вообще
    //     const isModInUser = user.mods.some(m => m.modId.toString() === modId);
    //     const isUserInMod = mod.authors.some(a => a.userId.toString() === userId);
    //
    //     if (!isModInUser && !isUserInMod) {
    //         void logger.info(`No link found between user ${userId} and mod ${modId}`, `UserService/removeMod`);
    //         return { unlinked: true }; // Связи и так нет
    //     }
    //
    //     // 2. Проверка: Нельзя удалить последнего владельца
    //     const modOwners = mod.authors.filter(a => a.role === EnumModRole.OWNER);
    //     const isRemovingOwner = mod.authors.find(a => a.userId.toString() === userId)?.role === EnumModRole.OWNER;
    //
    //     if (isRemovingOwner && modOwners.length <= 1) {
    //         throw new CustomError(`Cannot remove the last owner of the mod`, 400);
    //     }
    //
    //     // 3. Удаляем связи из массивов
    //     user.mods = user.mods.filter(m => m.modId.toString() !== modId);
    //     mod.authors = mod.authors.filter(a => a.userId.toString() !== userId);
    //
    //     // 4. Сохраняем обновления
    //     await user.save();
    //     await mod.save();
    //
    //     void logger.info(`Successfully unlinked user ${userId} from mod ${modId}`, `UserService/removeMod`);
    //     return { userId, modId, unlinked: true };
    // }


}