import {z} from "zod";
import {EnumRelationType, EnumResourceType, EnumSourceType} from "../../enums/resource.enum";

export const RelationSchema = z.object({
    relationType: z.enum(EnumRelationType),
    sourceType: z.enum(EnumSourceType),

    // Ссылка на внутренний ресурс (INTERNAL)
    resourceId: z.string().optional(),
    resourceType: z.enum(EnumResourceType).optional(),

    //Внешний ресурс (EXTERNAL)
    externalUrl: z.url().optional(),

    //Общие поля (RAW)
    name: z.string().min(1, "Имя связи обязательно"),
    versionRange: z.string().optional(),
    reason: z.string().optional()
});
export type RelationDto = z.infer<typeof RelationSchema>;