import {z} from "zod";
import {EnumModLoader, EnumResourceRole, EnumResourceType, EnumServerCore} from "../../enums/resource.enum";
import {UploadFileSchema} from "../common/file.schema";
import {DescriptionBlocksArraySchema} from "../common/description.schema";
import {RelationSchema} from "../common/relation.schema";
import {SUPPORT_VERSIONS} from "../../constants/constants";
import {BaseResourceSchema} from "./base.resource.schema";
import {EnumDevStatus, EnumEntityStatus} from "../../enums/status.enum";


export const ExistingImageSchema = z.object({
    url: z.string(),
    id: z.string(),
    isNew: z.boolean(),
    name: z.string(),
    fileObject: z.any().optional()
    // order: z.number().int().min(0)
});


export const ResourceAuthorSchema = z.object({
    user: z.string(),
    role: z.enum(Object.values(EnumResourceRole) as [string, ...string[]])
});

// ================ [RESOURCE] ================ \\

const maybeJsonArray = <T extends z.ZodTypeAny>(schema: T) =>
    z.preprocess((val) => {
        if (Array.isArray(val)) return val;
        if (typeof val === 'string' && val.trim() !== "") {
            try { return JSON.parse(val); } catch { return []; }
        }
        return val ?? [];
    }, z.array(schema)) // Здесь мы говорим Zod, что на выходе массив
        .catch([])          // На всякий случай, если парсинг упадет
        .default([]);       // Гарантируем наличие значения

// ================ [CREATE RESOURCE] ================ \\
const CreateBaseResourceFields = z.object({
    name: z.string().min(2),
    slug: z.string().min(2),
    shortDesc: z.string().max(250).optional(),
    price: z.coerce.number().min(0),
    images: maybeJsonArray(UploadFileSchema).optional().default([]),
    tags: maybeJsonArray(z.string()).optional().default([]),
    desc: z.preprocess((val) => {
        // console.log("--- DEBUG START ---");
        // console.log("Raw Type:", typeof val);
        // console.log("Raw Value:", val);

        if (typeof val === 'string') {
            try {
                const parsed = JSON.parse(val);
                // console.log("Parsed JSON:", parsed);
                // Если вы видите здесь [object Object], значит пришел не массив
                return parsed;
            } catch (e) {
                console.log("JSON Parse Error:", e);
                return val;
            }
        }

        // console.log("--- DEBUG END ---");
        return val;
    }, DescriptionBlocksArraySchema).optional().default([]),
    // contents: maybeJsonArray(z.uuid().or(z.string().regex(/^[0-9a-fA-F]{24}$/))).optional().default([]),
    relations: maybeJsonArray(RelationSchema).optional().default([]),
    authors: maybeJsonArray(ResourceAuthorSchema).optional().default([]),

});

const CreateModFields = CreateBaseResourceFields.extend({
    type: z.literal(EnumResourceType.MOD),
    modLoader: maybeJsonArray(z.enum(EnumModLoader)),
    mcVersion: maybeJsonArray(z.enum(SUPPORT_VERSIONS)),
    javaVersion: z.coerce.number().default(8)
});

const CreatePluginFields = CreateBaseResourceFields.extend({
    type: z.literal(EnumResourceType.PLUGIN),
    serverCore: maybeJsonArray(z.enum(Object.values(EnumServerCore) as [string, ...string[]])),
    javaVersion: z.coerce.number().default(8)
});

export const CreateResourceRequestSchema = z.discriminatedUnion('type', [
    CreateModFields,
    CreatePluginFields
]);

/**
 * Persistence-схема для CREATE.
 * Бэк заменяет images: UploadFileSchema[] → images: string[] (URL после загрузки).
 */
const CreateBasePersistenceFields = CreateBaseResourceFields.extend({
    images: z.array(z.url()).default([])
});

export const CreateResourcePersistenceSchema = z.discriminatedUnion('type', [
    CreateBasePersistenceFields.extend({
        type: z.literal(EnumResourceType.MOD),
        modLoader: z.array(z.enum(EnumModLoader)),
        mcVersion: z.array(z.enum(SUPPORT_VERSIONS)),
        javaVersion: z.number().default(8)
    }),
    CreateBasePersistenceFields.extend({
        type: z.literal(EnumResourceType.PLUGIN),
        serverCore: z.array(z.enum(Object.values(EnumServerCore) as [string, ...string[]])),
        javaVersion: z.number().default(8)
    })
]);

export const CreateResourceResponseSchema = z.object({
    message: z.string(),
    createdResource: z.lazy(() => BaseResourceSchema).optional()
});
// ================ [CREATE RESOURCE] ================ \\


// ================ [UPDATE RESOURCE] ================ \\

// 1. Выделяем поля, которые специфичны именно для процесса обновления
const UpdateSpecificFields = z.object({
    contents: z.preprocess((val) => {
        // console.log("--- DEBUG START ---");
        // console.log("Raw Type:", typeof val);
        // console.log("Raw Value:", val);

        if (typeof val === 'string') {
            try {
                const parsed = JSON.parse(val);
                // console.log("Parsed JSON:", parsed);
                // Если вы видите здесь [object Object], значит пришел не массив
                return parsed;
            } catch (e) {
                console.log("JSON Parse Error:", e);
                return val;
            }
        }

        // console.log("--- DEBUG END ---");
        return val;
    }, z.array(z.string())).optional().default([]),
    images: z.array(UploadFileSchema).optional(),//maybeJsonArray(UploadFileSchema).optional(),//z.array(z.string()).optional().default([]),
    newImages: maybeJsonArray(UploadFileSchema).optional(),
    devStatus: z.enum(EnumDevStatus).optional().default(EnumDevStatus.WIP),
    resourceStatus: z.enum(EnumEntityStatus).optional().default(EnumEntityStatus.DRAFT),
    // existingImages: z.array(ExistingImageSchema).optional().default([]),//maybeJsonArray(ExistingImageSchema).optional(),
    existingImages: z.preprocess((val) => {
        // console.log("--- DEBUG START ---");
        // console.log("Raw Type:", typeof val);
        // console.log("Raw Value:", val);

        if (typeof val === 'string') {
            try {
                const parsed = JSON.parse(val);
                // console.log("Parsed JSON:", parsed);
                // Если вы видите здесь [object Object], значит пришел не массив
                return parsed;
            } catch (e) {
                console.log("JSON Parse Error:", e);
                return val;
            }
        }

        // console.log("--- DEBUG END ---");
        return val;
    }, z.array(z.string())).optional().default([]),
    updatedAt: z.string().optional(),
    createdAt: z.string().optional(),
});

const UpdateModFields = CreateModFields
    // .omit({ images: true })
    .merge(UpdateSpecificFields)
    .partial()
    .extend({ type: z.literal(EnumResourceType.MOD) });

// 3. Формируем схему обновления для PLUGIN (по той же логике):
const UpdatePluginFields = CreatePluginFields
    // .omit({ images: true })
    .merge(UpdateSpecificFields)
    .partial()
    .extend({ type: z.literal(EnumResourceType.PLUGIN) });

// 4. Теперь собираем Request схему
export const UpdateResourceRequestSchema = z.discriminatedUnion('type', [
    UpdateModFields,
    UpdatePluginFields
]);


/**
 * Persistence-схема для UPDATE.
 * Бэк объединяет existingImages + загруженные newImages → images: string[].
 */

// Опять же, создаем переопределение для сохранения в БД
const PersistenceUpdateOverrides = z.object({
    images: z.array(z.string()).optional().default([]),
});

// Формируем Persistence для мода (наследуемся от UpdateModFields, чтобы сохранить поля мода!)
const UpdateModPersistence = UpdateModFields
    .omit({newImages: true, images: true, existingImages: true })
    .merge(PersistenceUpdateOverrides)
    .extend({ type: z.literal(EnumResourceType.MOD) }); // Убеждаемся, что type обязателен

// Формируем Persistence для плагина
const UpdatePluginPersistence = UpdatePluginFields
    .omit({newImages: true, images: true, existingImages: true })
    .merge(PersistenceUpdateOverrides)
    .extend({ type: z.literal(EnumResourceType.PLUGIN) });

export const UpdateResourcePersistenceSchema = z.discriminatedUnion('type', [
    UpdateModPersistence,
    UpdatePluginPersistence
]);

export const UpdateResourceResponseSchema = z.object({
    message: z.string(),
    updatedResource: z.lazy(() => BaseResourceSchema).optional()
});
// ================ [UPDATE RESOURCE] ================ \\



// ================ [DELETE RESOURCE] ================ \\
// export const DeleteModRequestSchema = z.object({
//     modId: z.string()
// });
// export type DeleteModRequestDto = z.infer<typeof DeleteModRequestSchema>;
//
//
// export const DeleteModResponseSchema = z.object({
//     message: z.string(),
//     deletedModId: z.string()
// });
// export type DeleteModResponseDto = z.infer<typeof DeleteModResponseSchema>;
export const DeleteResourceResponseSchema = z.object({
    message: z.string(),
    deletedResourceId: z.string()
});

// ================ [DELETE RESOURCE] ================ \\
