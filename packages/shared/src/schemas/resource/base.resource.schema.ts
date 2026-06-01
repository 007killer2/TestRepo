import {z} from "zod";
import {EnumModLoader, EnumResourceRole, EnumResourceType, EnumServerCore} from "../../enums/resource.enum";
import {EnumDevStatus, EnumEntityStatus} from "../../enums/status.enum";
import {SlimContentSchema} from "../content/content.schema";
import {DescriptionBlocksArraySchema} from "../common/description.schema";
import {UserSchema} from "../user/user.schema";
import {RelationSchema} from "../common/relation.schema";
import {PaginatedResponseSchema} from "../common/common.schema";

// ================ [RESOURCE] ================ \\
// export const SlimResourceSchema = z.object({
//     id: z.any().transform((v, ctx) => {
//         // console.log("v: ", v);
//         if (v && typeof v === 'object' && '_id' in v) return String(v._id);
//         if (typeof v === 'string') return v;
//         return String(v);
//     }),
//     slug: z.string(),
//     type: z.enum(EnumResourceType),
//     name: z.string().min(3).max(100),
//     images: z.array(z.string()).default([])
// });

export const BaseResourceSchema = z.object({
    id: z.any().transform((v, ctx) => {
        // console.log("v: ", v);
        if (v && typeof v === 'object' && '_id' in v) return String(v._id);
        if (typeof v === 'string') return v;
        return String(v);
    }),
    slug: z.string(),
    type: z.enum(EnumResourceType),
    name: z.string().min(3).max(100),
    price: z.number().min(0).default(0),
    images: z.array(z.string()).default([]),
    createdAt: z.coerce.date().transform((val) => val.toISOString()),
    updatedAt: z.coerce.date().transform((val) => val.toISOString()),
    deletedAt: z.date().nullable().default(null),
});

const ModSpecificSchema = z.object({
    type: z.literal(EnumResourceType.MOD),
    modLoader: z.array(z.enum(EnumModLoader)),
    mcVersion: z.array(z.string()),
    javaVersion: z.number()
});

const PluginSpecificSchema = z.object({
    type: z.literal(EnumResourceType.PLUGIN),
    serverCore: z.array(z.enum(EnumServerCore)),
    // mcVersion: z.array(z.string()),
    javaVersion: z.number()
});

const CommonSlimFields = {
    shortDesc: z.string().max(250).default(""),
    authorsCount: z.number().default(1),
    resourceStatus: z.enum(EnumEntityStatus).default(EnumEntityStatus.DRAFT),
    devStatus: z.enum(EnumDevStatus).default(EnumDevStatus.WIP),
    tags: z.array(z.string()).default([]),
    contents: z.array(z.string()).default([])
    // contents: z.lazy(() => z.array(SlimContentSchema)).default([])
};

const CommonFields = {
    shortDesc: z.string().max(250).default(""),
    authorsCount: z.number().default(1),
    resourceStatus: z.enum(EnumEntityStatus).default(EnumEntityStatus.DRAFT),
    devStatus: z.enum(EnumDevStatus).default(EnumDevStatus.WIP),
    tags: z.array(z.string()).default([]),
    contents: z.array(z.string()).default([]),
    authors: z.array(z.object({
        user: UserSchema,
        role: z.enum(EnumResourceRole).default(EnumResourceRole.CONTRIBUTOR)
    })),
    // contents: z.lazy(() => z.array(SlimContentSchema)).default([])
};

// 2. Поля, которые добавляются только в полной версии (Full)
const CommonFullFields = {
    desc: DescriptionBlocksArraySchema.default([]),
    authors: z.array(z.object({
        user: UserSchema,
        role: z.enum(EnumResourceRole).default(EnumResourceRole.CONTRIBUTOR)
    })),
    relations: z.array(RelationSchema).default([]),
    contents: z.lazy(() => z.array(SlimContentSchema)).default([])
};

export const SlimResourceSchema = z.discriminatedUnion('type', [
    BaseResourceSchema.extend(ModSpecificSchema.shape),
    BaseResourceSchema.extend(PluginSpecificSchema.shape),
]);

export const ResourceSchema = z.discriminatedUnion('type', [
    BaseResourceSchema.extend(ModSpecificSchema.shape).extend(CommonSlimFields),
    BaseResourceSchema.extend(PluginSpecificSchema.shape).extend(CommonSlimFields),
]);

export const MiddleResourceSchema = z.discriminatedUnion('type', [
    BaseResourceSchema.extend(ModSpecificSchema.shape).extend(CommonSlimFields).extend(CommonFields),
    BaseResourceSchema.extend(PluginSpecificSchema.shape).extend(CommonSlimFields).extend(CommonFields),
])
export const FullResourceSchema = z.discriminatedUnion('type', [
    BaseResourceSchema.extend(ModSpecificSchema.shape).extend(CommonSlimFields).extend(CommonFields).extend(CommonFullFields),
    BaseResourceSchema.extend(PluginSpecificSchema.shape).extend(CommonSlimFields).extend(CommonFields).extend(CommonFullFields),
]);



export const ResourceListResponseSchema = PaginatedResponseSchema(ResourceSchema);
// export const FullResourceSchema = ResourceSchema.extend({
//     desc: DescriptionBlocksArraySchema.default([]),
//     authors: z.array(z.object({
//         user: UserSchema,
//         role: z.enum(EnumResourceRole).default(EnumResourceRole.CONTRIBUTOR)
//     })),
//     relations: z.array(RelationSchema).default([]),
//     contents: z.lazy(() => z.array(SlimContentSchema)).default([])
// });
