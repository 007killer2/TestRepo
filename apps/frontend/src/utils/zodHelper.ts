import {z} from "zod";

export const isFieldRequired = (schema: z.ZodTypeAny, path: string): boolean => {
    if (schema instanceof z.ZodObject) {
        const fieldSchema = schema.shape[path];
        if (!fieldSchema) return false;

        return !fieldSchema.isOptional() && !fieldSchema.isNullable();
    }
    return false;
}