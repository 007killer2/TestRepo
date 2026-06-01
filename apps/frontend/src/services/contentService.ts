import {EnumDescriptionType, ImageBlockDto, UpdateContentRequestDto, UploadFileDto} from "@repo/shared";
import {BACKEND_URL} from "@frontend/utils/constants";

// type NormalizedContentDto = {
//     id: string;
//     title: string;
//     modId: string;
// };
export class ContentService {

    // static normalizeContents(
    //     contentIds: (string | { id: string })[] | undefined,
    //     contentsData: ContentResponseDto[] | undefined,
    //     isSimple: true
    // ): string[];
    //
    // static normalizeContents(
    //     contentIds: (string | { id: string })[] | undefined,
    //     contentsData: ContentResponseDto[] | undefined,
    //     isSimple?: false
    // ): NormalizedContentDto[];
    //
    // // Реализация
    // static normalizeContents(
    //     contentIds: (string | { id: string })[] | undefined,
    //     contentsData: ContentResponseDto[] | undefined,
    //     isSimple: boolean = false
    // ): (string | NormalizedContentDto)[] {
    //     return (contentIds ?? []).map(contentId => {
    //         const id = typeof contentId === "string" ? contentId : contentId.id;
    //         const contentObj = contentsData?.find(c => c.id === id);
    //
    //         if (isSimple) {
    //             return id;
    //         }
    //
    //         return {
    //             id,
    //             title: contentObj?.title ?? "Unknown",
    //             modId: contentObj?.modId ?? ""
    //         };
    //     });
    // }
    // static buildContentDto = (data: ContentFormValues): CreateContentDto => {
    //     return {
    //         title: data.title,
    //         contentType: data.contentType,
    //         modId: data.modId,
    //         desc: data.desc,
    //         price: data.price
    //     };
    // }

    // static buildDtoForCreate(
    //     data: ContentFormValues
    // ) {
    //     return this.buildContentDto(data);
    // }

    static buildDtoForUpdate(
        contentId: string,
        data: UpdateContentRequestDto,
    ) {
        return {
            contentId: contentId,
            data:  {
                title: data.title ?? "",
                contentType: data.contentType ?? "feature",
                resourceId: data.resourceId ?? "",
                images: data.images ?? [],
                desc: data.desc ?? [],
                price: data.price,
                devStatus: data.devStatus ?? 'wip',
                contentStatus: data.contentStatus ?? 'draft',
                relations: data.relations ?? [],
            }
        };
    }


    static buildContentFormData = (updatedData: UpdateContentRequestDto): FormData  => {
        const formData = new FormData();

        // formData.append("modId", contentId);

        if (updatedData.title) formData.append("title", updatedData.title);
        if (updatedData.contentType) formData.append("contentType", updatedData.contentType);
        if (updatedData.resourceId) formData.append("resourceId", updatedData.resourceId);
        if (updatedData.price) formData.append("price", updatedData.price.toString());
        if (updatedData.devStatus) formData.append("devStatus", updatedData.devStatus.toString());
        if (updatedData.contentStatus) formData.append("contentStatus", updatedData.contentStatus.toString());
        if (updatedData.relations) formData.append("relations", JSON.stringify(updatedData.relations));
        const images = updatedData.images as UploadFileDto[] | [];

        // if (images && images.length > 0) {
        //     console.log("images: ", images);
        //     images.forEach((image) => {
        //         console.log("Image: ", image);
        //         if (image.isNew && image.fileObject instanceof File) {
        //             const file = image.fileObject;
        //             let filename = file.name;
        //
        //             // если имя без расширения — добавить его из MIME-типа
        //             if (!/\.[a-zA-Z0-9]+$/.test(filename)) {
        //                 const ext = file.type.split("/")[1] || "png";
        //                 filename = `${filename}.${ext}`;
        //             }
        //
        //             formData.append("images", file, filename);
        //         }
        //     })
        // }

        // --- 🔧 1. Всегда отправляем список всех изображений (в текущем порядке)
        if (images && images.length > 0) {
            const imagesBlock = images as UploadFileDto[];
            const existingImageUrls = imagesBlock
                .filter((img: UploadFileDto) => !img.isNew)
                .map((img: UploadFileDto) => img.url.replace(BACKEND_URL, ""));

            formData.append("existingImages", JSON.stringify(existingImageUrls));

            // === 2️⃣ Новые файлы
            imagesBlock
                .filter((img: UploadFileDto) => img.isNew && img.fileObject instanceof File)
                .forEach(image => {
                    const file = image.fileObject!;
                    let filename = file.name;

                    if (!/\.[a-zA-Z0-9]+$/.test(filename)) {
                        const ext = file.type.split("/")[1] || "png";
                        filename = `${filename}.${ext}`;
                    }

                    formData.append("images", file, filename);
                });
        }
        // else {
        //     // Если нет изображений вообще
        //     formData.append("images", JSON.stringify([]));
        // }

        // === Обработка description ===
        const descFiles: File[] = [];

        console.log("updatedData.desc: ", updatedData.desc);

         const descForForm = updatedData.desc?.map((block) => {
            const image = block as ImageBlockDto;
            if (image.type === EnumDescriptionType.IMAGE && image.data?.file) {
                const fileObj = image.data.file as UploadFileDto;

                // Если это новый файл
                if (fileObj.isNew && fileObj.fileObject instanceof File) {
                    descFiles.push(fileObj.fileObject);

                    // Меняем ссылку на "descFiles[index]"
                    return {
                        ...image,
                        data: {
                            ...image.data,
                            file: {
                                ...fileObj,
                                url: `descFiles[${descFiles.length - 1}]`,
                                isNew: false, // уже учли в FormData
                            },
                        },
                    };
                }

                // Старое изображение — не трогаем
                return image;
            }
            return image;
        }) ?? [];
        console.log("descFiles: ", descFiles);
        // Добавляем файлы в FormData
        descFiles.forEach((file) => formData.append("descFiles", file));

        // Добавляем JSON desc
        formData.append("desc", JSON.stringify(descForForm));

        return formData;
    }
}