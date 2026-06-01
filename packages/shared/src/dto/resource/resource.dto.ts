import { z } from "zod";
import {
    BaseResourceSchema,
    FullResourceSchema, MiddleResourceSchema,
    ResourceListResponseSchema,
    ResourceSchema
} from "../../schemas/resource/base.resource.schema";
import {
    CreateResourcePersistenceSchema,
    CreateResourceRequestSchema,
    CreateResourceResponseSchema,
    DeleteResourceResponseSchema,
    ExistingImageSchema,
    ResourceAuthorSchema,
    UpdateResourcePersistenceSchema,
    UpdateResourceRequestSchema,
    UpdateResourceResponseSchema
} from "../../schemas/resource/resource.schema";


// ── Read ──────────────────────────────────────────────────────────────────────
export type ResourceAuthorDto       = z.infer<typeof ResourceAuthorSchema>;
export type BaseResourceDto         = z.infer<typeof BaseResourceSchema>;
export type ResourceDto             = z.infer<typeof ResourceSchema>;
export type MiddleResourceDto       = z.infer<typeof MiddleResourceSchema>;
export type FullResourceDto         = z.infer<typeof FullResourceSchema>;
export type ApiResourceResponse     = FullResourceDto;
export type ResourceListResponseDto = z.infer<typeof ResourceListResponseSchema>;

export type ModResource = Extract<ResourceDto, { type: "mod" }>;
export type PluginResource = Extract<ResourceDto, { type: "plugin" }>;

// ── Shared ────────────────────────────────────────────────────────────────────
/** Одно существующее изображение с порядком — используется на фронте в форме */
export type ExistingImageDto = z.infer<typeof ExistingImageSchema>;

// ── Create ────────────────────────────────────────────────────────────────────
/** Что фронт отправляет на API (images = UploadFileSchema[]) */
export type CreateResourceRequestDto  = z.infer<typeof CreateResourceRequestSchema>;
/** Сырой input формы до парсинга Zod */
export type CreateResourceFormInput   = z.input<typeof CreateResourceRequestSchema>;
/** Что бэк кладёт в БД (images = string[]) */
export type CreateResourcePersistenceDto = z.infer<typeof CreateResourcePersistenceSchema>;
export type CreateResourceResponseDto = z.infer<typeof CreateResourceResponseSchema>;

// ── Update ────────────────────────────────────────────────────────────────────
/** Что фронт отправляет на API (existingImages + newImages) */
export type UpdateResourceRequestDto     = z.infer<typeof UpdateResourceRequestSchema>;
/** Что бэк кладёт в БД (images = string[]) */
export type UpdateResourcePersistenceDto = z.infer<typeof UpdateResourcePersistenceSchema>;
export type UpdateResourceResponseDto    = z.infer<typeof UpdateResourceResponseSchema>;

// const t: UpdateResourceRequestDto = {};
// t.;
// t.newImages = [];
// t.existingImages = [];
// ── Delete ────────────────────────────────────────────────────────────────────
export type DeleteResourceResponseDto = z.infer<typeof DeleteResourceResponseSchema>;