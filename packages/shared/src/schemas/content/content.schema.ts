import {z} from "zod";
import {EnumContentType} from "../../enums/content.enum";
import {RelationSchema} from "../common/relation.schema";
import {DescriptionBlocksArraySchema} from "../common/description.schema";
import {BaseResourceSchema} from "../resource/base.resource.schema";
import {SlimUserSchema} from "../user/user.schema";
import {UploadFileSchema} from "../common/file.schema";
import {PaginatedResponseSchema} from "../common/common.schema";
import {EnumDevStatus, EnumEntityStatus} from "../../enums/status.enum";

// ================ [READ SCHEMAS] ================ \\
const IdOrObject = (schema: z.ZodTypeAny) => z.union([
    z.any().transform((v) => String(v)), // Берет ObjectId/Buffer/String и делает строку
    z.lazy(() => schema)                // Если это объект, валидирует по схеме
]);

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

export const SlimContentSchema = z.object({
    // id: z.string(),
    id: z.any().transform((v, ctx) => {
        // console.log("v: ", v);
        if (v && typeof v === 'object' && '_id' in v) return String(v._id);
        if (typeof v === 'string') return v;
        return String(v);
    }),
    title: z.string(),
    contentType: z.enum(EnumContentType),
    price: z.number(),
    images: z.array(z.string()),  // В БД и ответах API — всегда строки (URL)
    // createdAt: z.string(),
    // updatedAt: z.string()
    createdAt: z.coerce.date().transform((val) => val.toISOString()),
    updatedAt: z.coerce.date().transform((val) => val.toISOString()),
    deletedAt: z.date().nullable().default(null),
});

export const ContentSchema = SlimContentSchema.extend({
    // resourceId: z.union([z.string(), z.lazy(() => BaseResourceSchema)]),//z.lazy(() => BaseResourceSchema),
    // creatorId: z.union([z.string(), z.lazy(() => SlimUserSchema)]),//z.lazy(() => SlimUserSchema)//z.string(),
    devStatus: z.enum(EnumDevStatus).optional().default(EnumDevStatus.WIP),
    contentStatus: z.enum(EnumEntityStatus).optional().default(EnumEntityStatus.DRAFT),
    resourceId: z.lazy(() => BaseResourceSchema).nullable(),
    creatorId: z.lazy(() => SlimUserSchema).nullable().optional(),
});

export const FullContentSchema = ContentSchema.extend({
    relations: z.array(RelationSchema).default([]),
    desc: DescriptionBlocksArraySchema,

});

// ================ [CREATE CONTENT] ================ \\

export const CreateContentRequestSchema = z.object({
    title: z.string().min(3, ''),
    contentType: z.enum(EnumContentType).optional().default(EnumContentType.OTHER),
    price: z.coerce.number().min(0),
    // Новые файлы от фронта
    images: z.array(UploadFileSchema).optional().default([]),
    relations: maybeJsonArray(RelationSchema).optional().default([]),
    resourceId: z.string(),
    // creatorId: z.string(),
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
});

/**
 * Persistence-схема для CREATE.
 * Бэк заменяет images: UploadFileSchema[] → images: string[] после загрузки файлов.
 */
export const CreateContentPersistenceSchema = CreateContentRequestSchema.extend({
    images: z.array(z.string().url()).optional().default([])
});

export const CreateContentResponseSchema = z.object({
    message: z.string(),
    createdContent: z.object({
        id: z.string(),
        title: z.string(),
        contentType: z.enum(EnumContentType),
        price: z.number(),
        images: z.array(z.string()),
        relations: z.array(RelationSchema),
        modId: z.string(),
        desc: DescriptionBlocksArraySchema,
        createdAt: z.string(),
        updatedAt: z.string()
    })
});

// ================ [UPDATE CONTENT] ================ \\

// export const UpdateContentRequestSchema = z.object({
//     title: z.string().min(3, '').optional(),
//     contentType: z.enum(EnumContentType).optional(),
//     price: z.number().min(0, '').optional(),
//     /**
//      * Существующие изображения, которые юзер оставил (с порядком).
//      * Фронт формирует этот массив из текущей галереи, исключая удалённые.
//      */
//     // existingImages: z.array(ExistingImageSchema).optional().default([]),
//     existingImages: z.preprocess((val) => {
//         console.log("--- DEBUG START ---");
//         console.log("Raw Type:", typeof val);
//         console.log("Raw Value:", val);
//
//         if (typeof val === 'string') {
//             try {
//                 const parsed = JSON.parse(val);
//                 // console.log("Parsed JSON:", parsed);
//                 // Если вы видите здесь [object Object], значит пришел не массив
//                 return parsed;
//             } catch (e) {
//                 console.log("JSON Parse Error:", e);
//                 return val;
//             }
//         }
//
//         console.log("--- DEBUG END ---");
//         return val;
//     }, z.array(z.string())).optional().default([]),
//     /**
//      * Новые файлы, которые юзер добавил.
//      */
//     newImages: z.array(UploadFileSchema).optional().default([]),
//     images: z.array(UploadFileSchema).optional(),
//     relations: z.array(RelationSchema).optional().default([]),
//     modId: z.string().optional(),
//     desc: DescriptionBlocksArraySchema.optional().default([]),
// });





const UpdateSpecificFields = z.object({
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
    /**
     * Новые файлы, которые юзер добавил.
     */
    newImages: z.array(UploadFileSchema).optional().default([]),
    images: z.array(UploadFileSchema).optional(),
});

export const UpdateContentRequestSchema = z.object({
    title: z.string().min(3, '').optional(),
    contentType: z.enum(EnumContentType).optional(),
    price: z.coerce.number().min(0),
    /**
     * Существующие изображения, которые юзер оставил (с порядком).
     * Фронт формирует этот массив из текущей галереи, исключая удалённые.
     */
    // existingImages: z.array(ExistingImageSchema).optional().default([]),

    relations: maybeJsonArray(RelationSchema).optional().default([]),
    resourceId: z.string().optional(),
    creatorId: z.string().optional(),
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
    devStatus: z.enum(EnumDevStatus).optional().default(EnumDevStatus.WIP),
    contentStatus: z.enum(EnumEntityStatus).optional().default(EnumEntityStatus.DRAFT),
    updatedAt: z.string().optional(),
    createdAt: z.string().optional(),
}).extend(UpdateSpecificFields.shape).partial();
/**
 * Persistence-схема для UPDATE.
 * Бэк объединяет existingImages + загруженные newImages → images: string[].
 */
const PersistenceUpdateOverrides = z.object({
    images: z.array(z.string()).optional().default([]),
});

export const UpdateContentPersistenceSchema = UpdateContentRequestSchema
    .omit({  newImages: true, images: true, existingImages: true })
    .merge(PersistenceUpdateOverrides)
    .extend({
        images: z.array(z.string()).optional().default([])
    });

export const UpdateContentResponseSchema = z.object({
    message: z.string(),
    updatedContent: z.object({
        id: z.string(),
        title: z.string(),
        contentType: z.enum(EnumContentType),
        price: z.number(),
        images: z.array(z.string()),
        relations: z.array(RelationSchema),
        modId: z.string(),
        desc: DescriptionBlocksArraySchema,
        createdAt: z.string(),
        updatedAt: z.string()
    })
});

// ================ [DELETE CONTENT] ================ \\

export const DeleteContentRequestSchema = z.object({
    contentId: z.string()
});

export const DeleteContentResponseSchema = z.object({
    message: z.string(),
    deletedContentId: z.string()
});



export const ContentListResponseSchema = PaginatedResponseSchema(ContentSchema);