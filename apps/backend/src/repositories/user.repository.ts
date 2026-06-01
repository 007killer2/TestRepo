import {FilterQuery, SortOrder} from 'mongoose';
import {
    CreateUserPersistenceDto,
    CreateUserRequestDto,
    EnumUserRole, SessionListResponseDto,
    SignUpRequestDto, UpdateUserPersistenceDto,
    UpdateUserRequestDto
} from "@repo/shared";
import {SessionModel, UserModel} from "@backend/database/models";
import {IUserDoc} from "@backend/database/types";
import {IUserEntity} from "@backend/database/types/user.interface";
import {CustomError} from "@backend/utils/customError";
import {ISessionEntity} from "@backend/database/types/session.interface";


type FindByIdOptions = {
    useLean?: boolean;
    populated?: boolean;
};

export class UserRepository {

    private getModPopulates() {
        return [
            {path: "mods", populate: { path: "contents" }  },
        ];
    }


    public async getStats() {
        const stats = await UserModel.aggregate([
            {
                $group: {
                    _id: null,
                    total:   { $sum: 1 },
                    users:   { $sum: { $cond: [{ $eq: ['$role', 'user'] },   1, 0] } },
                    authors: { $sum: { $cond: [{ $eq: ['$role', 'author'] }, 1, 0] } },
                    admins:  { $sum: { $cond: [{ $eq: ['$role', 'admin'] },  1, 0] } },
                },
            },
            {
                $project: {
                    _id: 0,  // убираем ненужный null
                    total: 1,
                    users: 1,
                    authors: 1,
                    admins: 1,
                },
            },
        ]);

        // const stats = result[0];

        const result = stats[0];
        console.log("result: ", result);
        return {
            total: result.total || 0,
            users: result.users || 0,
            authors: result.authors || 0,
            admins: result.admins || 0,
        };
    }


    async findAll(filter: FilterQuery<IUserDoc>, skip: number, limit: number, sort: Record<string, SortOrder>) {
        const [items, total] = await Promise.all([
            UserModel.find(filter)
                .sort(sort)
                .skip(skip)
                .limit(limit)
                .lean(),
            UserModel.countDocuments(filter)
        ]);

        const finalItems = items.map(item => ({
            ...item,
            id: item._id.toString() // Добавляем id вручную перед отправкой в сервис
        }));

        return {
            items: finalItems,
            total
        }
    }


    async findById(
        userId: string,
        populateFields?: string[],
        useLean: boolean = true
    ): Promise<IUserEntity | null> {
        let query = UserModel.findById(userId);

        if (populateFields?.length) {
            populateFields.forEach(field => {
                query = query.populate(field);
            });
        }

        return useLean ? query.lean<IUserEntity>().exec() : query.exec();
    }

    async findOne(filter: FilterQuery<IUserEntity>, populateFields?: string[]): Promise<IUserEntity | null> {
        let query = UserModel.findOne(filter);

        if (populateFields?.length) {
            populateFields.forEach(field => {
                query = query.populate(field);
            });
        }

        return query.exec();
    }

    async findByUsername(username: string, populate?: string[]) {
        return this.findOne({ username }, populate);
    }

    async findByEmail(email: string, populate?: string[]) {
        return this.findOne({ email }, populate);
    }

    async findForAuth(usernameOrEmail: string): Promise<IUserEntity | null> {
        const filter = {
            $or: [
                {email: usernameOrEmail.toLowerCase()},
                {username: usernameOrEmail}
            ]
        };

        return await UserModel.findOne(filter).select('+passwordHash').lean().exec() as IUserEntity | null;
    }



    async findByIdProjection(
        userId: string,
    ): Promise<IUserEntity | null> {

        const user = await UserModel.findById(userId)
            .lean()
        ;

        if (!user) return null;


        return {
            ...user,
            id: user._id.toString()
        };
    }

    async findPrivateByIdProjection(
        userId: string,
    ): Promise<IUserEntity | null> {

        const user = await UserModel.findById(userId)
            .select('+oauth')
            .lean()
        ;

        if (!user) return null;


        return {
            ...user,
            id: user._id.toString()
        };
    }

    async findByIdPopulated(userId: string, useLean: boolean) {
        const query = UserModel.findById(userId);
        if (useLean) {
            return query.populate(this.getModPopulates()).lean().orFail(
                new CustomError(`User with id ${userId} not found`, 404)
            ).exec();
        } else {
            return query.populate(this.getModPopulates()).orFail(
                new CustomError(`User with id ${userId} not found`, 404)
            ).exec();
        }
    }

    async findByIdLean(userId: string, populated: boolean) {
        const query = UserModel.findById(userId);
        if (populated) {
            return query.populate(this.getModPopulates()).lean().orFail(
                new CustomError(`User with id ${userId} not found`, 404)
            ).exec();
        } else {
            return query.lean().orFail(
                new CustomError(`User with id ${userId} not found`, 404)
            ).exec();
        }
    }


    async create(data: CreateUserPersistenceDto): Promise<IUserEntity> {
        const {password, ...d} = data;

        return UserModel.create({
            ...d,
            passwordHash: password,
            modsCount: 0
        });
    }

    async register(data: SignUpRequestDto): Promise<IUserEntity> {
        return UserModel.create({
            username: data.username,
            passwordHash: data.password,
            email: data.email ?? undefined,
            role: EnumUserRole.USER
        });
    }


    async update(userId: string, update: Partial<UpdateUserPersistenceDto>): Promise<IUserEntity> {
       return UserModel.findByIdAndUpdate(userId, update, { new: true, runValidators: true })
            .orFail(new CustomError(`User with id ${userId} not found`, 404))
           .exec();
    }

    async delete(userId: string): Promise<IUserEntity> {
        const user = await UserModel.findByIdAndDelete(userId)
            .orFail(new CustomError(`User with id ${userId} not found`, 404))
            .exec();


        return user;
    }

    async findAllUserSessions(
        filter: FilterQuery<ISessionEntity>,
        skip: number,
        limit: number
    ): Promise<{
        items: Array<ISessionEntity & { id: string }>;
        total: number;
    }> {
        const itemsPromise = SessionModel.find(filter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean<ISessionEntity[]>()
            .exec();

        const totalPromise = SessionModel.countDocuments(filter);

        const [items, total] = await Promise.all([itemsPromise, totalPromise]);

        const finalItems = items.map((item) => ({
            ...item,
            id: item._id.toString(),
        }));

        return {
            items: finalItems,
            total,
        };
    }

    async incrementResourcesCount(userIds: string[], delta: 1 | -1): Promise<void> {
    await UserModel.updateMany(
        { _id: { $in: userIds } },
        { $inc: { modsCount: delta } }
    );
}

}