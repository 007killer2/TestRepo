import {z} from "zod";
import {EnumResourceType} from "../../enums/resource.enum";

export const PaginatedResponseSchema = <T extends z.ZodTypeAny>(itemSchema: T) =>
    z.object({
        items: z.array(itemSchema), // Имя поля можно сделать generic, например 'items'
        meta: z.object({
            total: z.number(),
            page: z.number(),
            pages: z.number(),
            limit: z.number(),
        }),
    });

const ResourceTypeSchema = z.enum(EnumResourceType);
export const StatsResponseSchema = z.object({
    total: z.number(),
    paid: z.number(),
    free: z.number(),
    avgPrice: z.number(),
    byType: z.record(ResourceTypeSchema, z.number())
});

export const StatsUsersSchema = z.object({
    total: z.number(),
    users: z.number(),
    authors: z.number(),
    admins: z.number(),
})