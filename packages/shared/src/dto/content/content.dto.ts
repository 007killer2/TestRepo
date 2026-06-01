import {z} from "zod";
import {
    ContentListResponseSchema,
    ContentSchema,
    CreateContentRequestSchema, CreateContentResponseSchema, DeleteContentRequestSchema, DeleteContentResponseSchema,
    FullContentSchema,
    SlimContentSchema, UpdateContentPersistenceSchema, UpdateContentRequestSchema, UpdateContentResponseSchema
} from "../../schemas/content/content.schema";


export type SlimContentDto = z.infer<typeof SlimContentSchema>;
export type ContentDto = z.infer<typeof ContentSchema>;
export type FullContentDto = z.infer<typeof FullContentSchema>;
export type ContentListResponseDto = z.infer<typeof ContentListResponseSchema>;


export type CreateContentRequestDto = z.infer<typeof CreateContentRequestSchema>;
export type CreateContentResponseDto = z.infer<typeof CreateContentResponseSchema>;

export type UpdateContentRequestDto = z.infer<typeof UpdateContentRequestSchema>;
export type UpdateContentPersistenceDto = z.infer<typeof UpdateContentPersistenceSchema>;
export type UpdateContentResponseDto = z.infer<typeof UpdateContentResponseSchema>;

export type DeleteContentRequestDto = z.infer<typeof DeleteContentRequestSchema>;
export type DeleteContentResponseDto = z.infer<typeof DeleteContentResponseSchema>;
