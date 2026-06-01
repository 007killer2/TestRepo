import {z} from "zod";
import {
    ChecklistBlockSchema, CodeBlockSchema,
    HeaderBlockSchema, HtmlBlockSchema,
    ImageBlockSchema, ListBlockSchema, QuoteBlockSchema, TableBlockSchema,
    TextBlockSchema,
    TextFragmentSchema,
    YouTubeBlockSchema
} from "../../schemas/common/description.schema";


export type TextFragment = z.infer<typeof TextFragmentSchema>;
export type TextBlockDto = z.infer<typeof TextBlockSchema>;
export type ImageBlockDto = z.infer<typeof ImageBlockSchema>;
export type YouTubeBlockDto = z.infer<typeof YouTubeBlockSchema>;
export type HeaderBlockDto = z.infer<typeof HeaderBlockSchema>;
export type ChecklistBlockDto = z.infer<typeof ChecklistBlockSchema>;
export type ListBlockDto = z.infer<typeof ListBlockSchema>;
export type TableBlockDto = z.infer<typeof TableBlockSchema>;
export type CodeBlockDto = z.infer<typeof CodeBlockSchema>;
export type QuoteBlockDto = z.infer<typeof QuoteBlockSchema>;
export type HTMLBlockDto = z.infer<typeof HtmlBlockSchema>;
// export interface TextFragment {
//     text: string;
//     styles?: {
//         color?: string;         // #RRGGBB
//         backgroundColor?: string; // #RRGGBB
//         bold?: boolean;
//         italic?: boolean;
//         underline?: boolean;
//         // можно добавить другие inline-стили по необходимости
//     };
// }
//
// // Типы данных для каждого блока
// export interface TextBlockDto {
//     type: typeof EnumDescriptionType.TEXT;
//     data: TextFragment[];
// }
//
// export interface ImageBlockDto {
//     type: typeof EnumDescriptionType.IMAGE;
//     data: {
//         file: UploadedFile;  // объект UploadedFile для нового или существующего изображения
//         alt?: string;
//         title?: string;
//     };
// }
//
// export interface YouTubeBlockDto {
//     type: typeof EnumDescriptionType.YOUTUBE;
//     data: {
//         videoId: string;
//     };
// }
//
// export interface HeaderBlockDto {
//     type: typeof EnumDescriptionType.HEADER;
//     data: {
//         text: string;
//         level: 1 | 2 | 3 | 4 | 5 | 6;
//     };
// }
//
// export interface ListItemDto {
//     content: string;
//     items?: ListItemDto[]; // вложенные пункты
// }
//
// export interface ListBlockDto {
//     type: typeof EnumDescriptionType.LIST;
//     data: {
//         ordered: boolean;
//         items: ListItemDto[];
//     };
// }
//
// export interface CheckListItemDto {
//     content: string;
//     meta: {
//         checked: boolean;
//     }
//     items?: CheckListItemDto[]; // вложенные пункты
// }
//
// export interface ChecklistBlockDto {
//     type: typeof EnumDescriptionType.CHECKLIST;
//
//     data: {
//         meta?: {},
//         items: CheckListItemDto[]
//     }
// }
//
// export interface GenericListItemDto {
//     content: string;
//     items?: GenericListItemDto[];
//     meta?: { checked?: boolean }; // необязательное, только для чеклиста
// }
//
// export interface GenericListBlockDto {
//     type: typeof EnumDescriptionType.LIST | typeof EnumDescriptionType.CHECKLIST;
//     data: {
//         ordered?: boolean; // только для обычного списка
//         items: GenericListItemDto[];
//     };
// }
//
// export interface CodeBlockDto {
//     type: typeof EnumDescriptionType.CODE;
//     data: {
//         language?: string;
//         code: string;
//     };
// }
//
// export interface TableBlockDto {
//     type: typeof EnumDescriptionType.TABLE;
//     data: {
//         headers?: string[];          // заголовки колонок (опционально)
//         rows: Array<string[]>;       // данные таблицы: массив строк, где каждая строка — массив ячеек
//     };
// }
//
// export interface QuoteBlockDto {
//     type: typeof EnumDescriptionType.QUOTE;
//     data: {
//         text: string;       // сама цитата
//         author?: string;    // автор цитаты (опционально)
//     };
// }
//
// export interface HTMLBlockDto{
//     type: typeof EnumDescriptionType.HTML,
//     data: string;
// }

//export type DescriptionBlockDto = TextBlockDto | ImageBlockDto | YouTubeBlockDto | HeaderBlockDto | GenericListBlockDto | TableBlockDto | CodeBlockDto | QuoteBlockDto | HTMLBlockDto;
