import {Document, Types} from "mongoose";
import {z} from "zod";
import {FullUserDto, FullUserSchema} from "@repo/shared";



// export interface IAuthor {
//     username: string;
//     avatar?: string;
//     links: AuthorLinkDto[];
//     mods: Types.ObjectId[];
//     role: EnumUserRole;
// }

// export interface IAuthorDoc extends IAuthor, Document {
//     _id: Types.ObjectId;
//     createdAt: Date;
//     updatedAt: Date;
// }
//
// export interface IAuthorPopulatedDoc extends Omit<IAuthorDoc, 'mods'> {
//     mods: IModDoc[]; // уже populate
// }

// export interface IUserBase<TMod = Types.ObjectId | IModDoc> {
//     username: string;
//     avatar?: string;
//     links: UserLinkDto[];
//     mods: TMod[];
//     role: EnumUserRole;
//     email: string;
//     password: string;
//     bio: string;
// }

//
// export interface IUserServer extends IUser {
//     _id: Types.ObjectId;
//     createdAt: Date;
//     updatedAt: Date;
//     password: string; // Хеш пароля
//     // Здесь же можно добавить refreshTokenHash, если хранишь его в юзере
// }
//
// export type IUserDoc = FullUserDto & Document;
//
// // export interface IUserDoc extends IUser<Types.ObjectId>, Document{
// //     _id: Types.ObjectId;
// //     createdAt: Date;
// //     updatedAt: Date;
// // }
//
// export interface IUserPopulatedDoc extends IUser<IModDoc>, Document{
//     _id: Types.ObjectId;
//     createdAt: Date;
//     updatedAt: Date;
// }

type UserData = Omit<FullUserDto, 'id' | 'createdAt' | 'updatedAt'>;

export type IUserDoc = UserData & Document & {
    _id: Types.ObjectId;
    passwordHash: string; // Поле только для БД
    email?: string;
    createdAt: Date;      // В БД это Date, а не string
    updatedAt: Date;
};

const DbMixin = z.object({
    // _id: z.instanceof(Types.ObjectId), // Или z.instanceof(ObjectId) если используете Mongo драйвер напрямую
    // createdAt: z.date(),
    // updatedAt: z.date(),
    ...Document,
    // Скрытые поля (будут только на бекенде)
    passwordHash: z.string(),
    // isDeleted: z.boolean().default(false),
    // internalVersion: z.number().default(1),
});

// export const BaseUserEntitySchema = DbMixin.extend(BaseUserSchema.shape);
// export const SlimUserEntitySchema = DbMixin.extend(SlimUserSchema.shape);
// export const UserEntitySchema     = DbMixin.extend(UserSchema.shape);
// export const FullUserEntitySchema = DbMixin.extend(FullUserSchema.shape);
//
//
// export interface BaseUserEntity extends z.infer<typeof BaseUserEntitySchema>, Document {
//     _id: Types.ObjectId, // Или z.instanceof(ObjectId) если используете Mongo драйвер напрямую
//     createdAt: Date,
//     updatedAt: Date,
// }
// export interface SlimUserEntity extends z.infer<typeof SlimUserEntitySchema>, Document {
//     _id: Types.ObjectId, // Или z.instanceof(ObjectId) если используете Mongo драйвер напрямую
//     createdAt: Date,
//     updatedAt: Date,
// }
// export interface UserEntity extends z.infer<typeof UserEntitySchema>, Document {
//     _id: Types.ObjectId, // Или z.instanceof(ObjectId) если используете Mongo драйвер напрямую
//     createdAt: Date,
//     updatedAt: Date,
// }
// export interface FullUserEntity extends z.infer<typeof FullUserEntitySchema>, Document {
//     _id: Types.ObjectId, // Или z.instanceof(ObjectId) если используете Mongo драйвер напрямую
//     createdAt: Date,
//     updatedAt: Date,
// }

export type RawFullUserData = z.infer<typeof FullUserSchema>;
export type IUserEntity = RawFullUserData & {
    _id: Types.ObjectId, // Или z.instanceof(ObjectId) если используете Mongo драйвер напрямую
    createdAt: Date,
    updatedAt: Date,
    passwordHash?: string;
};
// const t: FullUserEntity = {};

