import {z} from "zod";
import {Document, Types} from "mongoose";
import {EnumModLoader, EnumServerCore, FullResourceSchema, RelationSchema} from "@repo/shared";

type UnionToIntersection<U> = (U extends any ? (k: U) => void : never) extends (k: infer I) => void ? I : never;

const DbMixin = z.object({
    ...Document,
});

export const RelationEntitySchema = DbMixin.extend(RelationSchema.shape);

export interface IRelationEntity extends z.infer<typeof RelationEntitySchema> {
    _id: Types.ObjectId,
    createdAt: Date,
    updatedAt: Date
}


const DbFields = {
    _id: z.custom<Types.ObjectId>(),
    createdAt: z.date(),
    updatedAt: z.date(),
};

// export const ResourceEntitySchema = z.object({
//     ...FullResourceSchema,
//     ...DbFields
// });
export const ResourceEntitySchema = FullResourceSchema.and(
    z.object(DbFields)
);
// 3. Чистый интерфейс
// export type IResourceEntity = z.infer<typeof ResourceEntitySchema>;
// export type IResourceEntity = z.infer<typeof FullResourceSchema> & {
//     _id: Types.ObjectId;
//     createdAt: Date;
//     updatedAt: Date;
//     // Явно добавляем поля, которые Mongoose может не увидеть через Union
//     modLoader?: EnumModLoader[];
//     serverCore?: EnumServerCore[];
// };
type RawResourceData = z.infer<typeof FullResourceSchema>;

// 2. Создаем тип для Mongoose, который объединяет все возможные поля в одно
export type IResourceEntity = RawResourceData & {
    _id: Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
    // Добавляем опционально все специфичные поля, чтобы TS не ругался в конструкторе Schema
    modLoader?: EnumModLoader[];
    serverCore?: EnumServerCore[];
    images?: string[];
    mcVersion?: string[];
    javaVersion?: number;
};