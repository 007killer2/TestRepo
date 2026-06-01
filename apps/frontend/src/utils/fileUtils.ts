import {UploadFileDto} from "@repo/shared";
import {BACKEND_URL} from "@frontend/utils/constants";

export const createTempId = (): string =>
    `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

export const checkFileSize = (file: File, maxMB: number): boolean => {
    const maxBytes = maxMB * 1024 * 1024;
    return file.size <= maxBytes;
};

// Creates an UploadedFile object from a native File object
export const createLocalUploadedFile = (file: File): UploadFileDto => ({
    id: createTempId(),
    fileObject: file,
    name: file.name,
    size: file.size,
    type: file.type,
    isNew: true,
    url: URL.createObjectURL(file),
});

// Creates an UploadedFile object from a backend URL (Requirement 5)
export const createRemoteUploadedFile = (urlPath: string): UploadFileDto => {
    const fullUrl = `${BACKEND_URL}${urlPath}`;
    const name = urlPath.split("/").pop() || "remote-file";

    return {
        id: createTempId(),
        url: fullUrl, // сохраняем только относительный путь
        name,
        isNew: false
    };
};

export const createImage = (url: string): Promise<HTMLImageElement> =>
    new Promise((resolve, reject) => {
        const img = new Image();
        img.src = url;
        img.crossOrigin = "anonymous";
        img.onload = () => resolve(img);
        img.onerror = reject;
    });


export interface ImageSourceEntity {
    id: string;
    images: string[];
}

export const transformBackendUrlsToUploadedFiles = (
    images: string[],
): any => {
    if (!images?.length) return [];

    return images.map(urlPath => createRemoteUploadedFile(urlPath));
};


export const getExtensionFromMime = (mime: string): string => {
    switch (mime) {
        case "image/jpeg":
            return ".jpg";
        case "image/png":
            return ".png";
        case "image/webp":
            return ".webp";
        case "image/svg+xml":
            return ".svg";
        default:
            return "";
    }
};


/////////////////////////

// function createUploadedFile(file: File): UploadedFile {
//     return {
//         id: createTempId(),
//         previewUrl: URL.createObjectURL(file),
//         srcFile: file,
//         name: file.name,
//         type: file.type,
//         size: file.size,
//         isNew: false
//     };
// }



/**
 * Возвращает список локальных файлов из кастомного ImageTool (LocalImageTool)
 * вместе с метаданными.
 */
// export interface LocalImageFile {
//     tempId?: string;
//     previewUrl?: string;
//     caption?: string;
//     file?: File;
//     fileName?: string;
//     size?: number;
// }
//
// export async function getLocalFilesFromEditor(editorRef: React.RefObject<EditorJS>) {
//     if (!editorRef.current) return [];
//
//     const data = await editorRef.current.save();
//
//     const localFiles: LocalImageFile[] = data.blocks
//         .filter((block) => block.type === "customImage" && (block.data as any).file)
//         .map((block) => {
//             const d = block.data as any;
//             return {
//                 tempId: d.tempId,
//                 previewUrl: d.previewUrl,
//                 caption: d.caption,
//                 file: d.file,
//                 fileName: d.fileName,
//                 size: d.size,
//             } as LocalImageFile;
//         });
//
//     return localFiles;
// }