import {z} from "zod";
import {FILE_UPLOAD_CONSTANTS} from "../../constants/constants";

// export type UploadedFile = {
//     id: string;
//     url: string;    // локальный файл (File) или URL (string)
//     name: string;
//     size?: number;
//     type?: string;
//     isNew: boolean;
//     fileObject?: File;
// };

const FileBinarySchema = z
    .any()
    .refine((file) => {
        console.log("file: ", file);
        // Если это не файл (например, пустой объект после JSON.stringify),
        // или если файл уже загружен (isNew: false), пропускаем проверку размера.
        if (!file || typeof file.size !== 'number') return true;
        return file.size <= FILE_UPLOAD_CONSTANTS.MAX_IMAGE_SIZE;
    }, 'Максимальный размер фото — 5MB')
    .refine((file) => {
        console.log("file2: ", file);
        if (!file || typeof file.type !== 'string') return true;
        return FILE_UPLOAD_CONSTANTS.ALLOWED_IMAGE_TYPES.includes(file.type);
    }, "Допустимы только .jpg, .png и .webp");

// 2. Схема для объекта UploadedFile (то, что лежит в RHF)
export const UploadFileSchema = z.object({
    id: z.string(),
    url: z.string(), // Превью или старый URL
    name: z.string(),
    isNew: z.boolean(),
    size: z.number().optional(),
    type: z.string().optional(),
    // Вставляем валидацию бинарника сюда:
    fileObject: FileBinarySchema.optional(),
}).loose();