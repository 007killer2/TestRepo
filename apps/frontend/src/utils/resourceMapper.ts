import {
    ApiResourceResponse,
    EnumResourceType, FullContentDto,
    SUPPORT_VERSIONS, UpdateContentRequestDto,
    UpdateResourceRequestDto
} from "@repo/shared";
import {transformBackendUrlsToUploadedFiles} from "@frontend/utils/fileUtils";

type SupportedVersion = (typeof SUPPORT_VERSIONS)[number];

export const mapResourceApiToForm = (data: ApiResourceResponse): UpdateResourceRequestDto => {
    console.log("api data: ", data);
    const transformedImages = data.images
        ? transformBackendUrlsToUploadedFiles(data.images)
        : [];
    const base = {
        type: data.type,
        name: data.name,
        slug: data.slug,
        price: data.price,
        shortDesc: data.shortDesc || "",
        devStatus: data.devStatus || "wip",
        resourceStatus: data.resourceStatus,
        // Передаем сюда массив объектов для формы
        // existingImages: data.images.map((url, index) => ({
        //     url: url,
        //     order: index
        // })),
        existingImages: data.images,//data.images.map(urlPath => createRemoteUploadedFile(urlPath)),
        newImages: [], // Изначально новых файлов нет
        authors: data.authors.map(a => ({
            user: typeof a.user === "string" ? a.user : a.user.id,
            role: a.role
        })),
        desc: data.desc || [],
        tags: data.tags || [],
        javaVersion: data.javaVersion,
        contents: data.contents.map((el) => {
            return el.id;
        }) || [],
        images: transformedImages,
        relations: data.relations || [],
        updatedAt: data.updatedAt || undefined,
        createdAt: data.createdAt || undefined,
    };

    console.log("base: ", base);

    if (data.type === EnumResourceType.MOD) {
        return {
            ...base,
            type: EnumResourceType.MOD,
            modLoader: data.modLoader || [],
            mcVersion: (data.mcVersion || []) as SupportedVersion[]
        };
    } else {
        return {
            ...base,
            type: EnumResourceType.PLUGIN,
            serverCore: data.serverCore || [],
        };
    }

}

export const mapContentApiToForm = (data: FullContentDto): UpdateContentRequestDto => {
    console.log("api data: ", data);
    const transformedImages = data.images
        ? transformBackendUrlsToUploadedFiles(data.images)
        : [];
    const base = {
        title: data.title,
        price: data.price,
        resourceId: data?.resourceId?.id,
        creatorId: data?.creatorId?.id,
        contentType: data.contentType,
        relations: data.relations || [],
        devStatus: data.devStatus || "wip",
        contentStatus: data.contentStatus,
        // Передаем сюда массив объектов для формы
        // existingImages: data.images.map((url, index) => ({
        //     url: url,
        //     order: index
        // })),
        existingImages: data.images,//data.images.map(urlPath => createRemoteUploadedFile(urlPath)),
        newImages: [], // Изначально новых файлов нет
        desc: data.desc || [],
        contents: [],
        images: transformedImages,
        updatedAt: data.updatedAt || undefined,
        createdAt: data.createdAt || undefined,
    };

    console.log("base: ", base);

    return base;

}

/*

{
    "name": "Test",
    "slug": "test",
    "shortDesc": "",
    "price": 500,
    "tags": [],
    "contents": [],
    "relations": [
        {
            "relationType": "REQUIRED",
            "sourceType": "RAW",
            "name": "test",
            "versionRange": "12",
            "reason": "api"
        }
    ],
    "authors": [
        {
            "user": "007killer2",
            "role": "contributor"
        }
    ],
    "type": "mod",
    "modLoader": [
        "Forge",
        "Fabric",
        "Lite Loader"
    ],
    "mcVersion": [
        "1.7.10",
        "1.12.2"
    ],
    "javaVersion": 9,
    "images": [],
    "newImages": [],
    "existingImages": [],
    "desc": [
        {
            "type": "image",
            "data": {
                "file": {
                    "id": "1772962907829-x17k5uf",
                    "url": "/uploads/resources/mods/69ad446de9b4056600ca8fbd/69ad446de9b4056600ca8fbd_1772962925049_desc_0.png",
                    "name": "2.png",
                    "isNew": false,
                    "size": 5854,
                    "type": "image/png"
                },
                "alt": "test",
                "title": "test"
            }
        },
        {
            "type": "header",
            "data": {
                "text": "header",
                "level": 2
            }
        }
    ]
}
 */
export const mapFormToApi = (values: UpdateResourceRequestDto) => {
    // 1. Собираем список URL тех картинок, которые НЕ новые и остались в списке
    // const imagesToKeep = values.images
    //     .filter(img => !img.isNew)
    //     .map(img => img.url.replace(BACKEND_URL, '')); // Чистим префикс для БД
    console.log("values: ", values);

    // 2. Формируем чистый DTO для Zod (без uiImages и прочего мусора)
    const dto: UpdateResourceRequestDto = {
        ...values,
        // images: imagesToKeep, // Только оставшиеся старые ссылки
    } as any;

    // Убираем техническое поле, чтобы не бесило бекенд
    delete (dto as any).uiImages;

    return dto;
};


//
// function formToApiPayload(values: UpdateResourceFormValues): UpdateResourceRequestDto {
//     const activeImages = values.uiImages.filter(img => !img.isDeleted);
//
//     return {
//         ...values,
//         existingImages: activeImages
//             .filter(img => !img.isNew)
//             .map((img, index) => ({ url: img.url, order: index })),
//         newImages: activeImages
//             .filter(img => img.isNew)
//             .map(img => img.fileObject!)
//             // UploadFileSchema — собираем объект как ожидает схема
//             .map((file, index) => ({
//                 id: crypto.randomUUID(),
//                 url: URL.createObjectURL(file),
//                 name: file.name,
//                 size: file.size,
//                 type: file.type,
//                 isNew: true,
//                 fileObject: file
//             })),
//         uiImages: undefined // не уходит на бэк
//     };
// }