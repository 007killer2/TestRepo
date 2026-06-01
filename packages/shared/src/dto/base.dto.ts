import {z} from "zod";
import {UploadFileSchema} from "../schemas/common/file.schema";
import {StatsResponseSchema, StatsUsersSchema} from "../schemas/common/common.schema";

// То, как данные выглядят на ФРОНТЕ (DTO)
export const DtoMixin = z.object({
    id: z.string(),
    createdAt: z.string(), // ISO String
    updatedAt: z.string(), // ISO String
});

export type UploadFileDto = z.infer<typeof UploadFileSchema>;

export interface ErrorResponseDto {
    message: string;
}


export type StatsResponseDto = z.infer<typeof StatsResponseSchema>;

export type StatsUsersResponseDto = z.infer<typeof StatsUsersSchema>;