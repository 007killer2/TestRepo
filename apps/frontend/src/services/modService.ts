export class ModService {

    // static normalizeMods(mods: ModResponseDto[] | string[]): string[] {
    //     return mods?.map(mod => typeof mod === "string" ? mod : mod.id) ?? [];
    // }

    // static buildModFormValues(
    //     mod: ModResponseDto,
    //     authorsData?: UserResponseDto[],
    //     contentsData?: ContentResponseDto[]
    // ) {
    //     const normalizedAuthors = UserService.normalizeAuthors(mod.authors, authorsData);
    //     const normalizedContents = ContentService.normalizeContents(mod.contents, contentsData);
    //
    //     return {
    //         modId: mod.modId,
    //         modName: mod.modName,
    //         authors: normalizedAuthors.map(a => a.id),
    //         versions: mod.versions ?? [],
    //         desc: mod.desc ?? [],
    //         dependencies: mod.dependencies ?? [],
    //         price: mod.price ?? [],
    //         contents: normalizedContents.map(c => c.id)
    //     };
    // }

    // static buildModInfo = (data: ModResponseDto): {
    //     modId: string;
    //     modName: string;
    //     contents: {
    //         title: string;
    //     }[]
    // } => {
    //
    //     return {
    //         modId: data.modId,
    //         modName: data.modName,
    //         contents: data.contents.map((content) => {
    //             if (typeof content === "string") {
    //                 return {
    //                     title: content
    //                 };
    //             }
    //             return {title: content.title};
    //         })
    //     }
    //
    // }

    // static buildModDto = (data: ModFormValues): ModCreateDto => {
    //     return {
    //         modId: data.modId,
    //         modName: data.modName,
    //
    //         // desc: data.desc,
    //         versions: Array.isArray(data.versions) ? data.versions : Array.from(data.versions),
    //         authors: data.authors,
    //         price: data.price,
    //         contents: data.contents,
    //         dependencies: data.dependencies
    //     };
    //
    // }

    // static buildDtoForCreate(
    //     data: ModFormValues,
    // ) {
    //     return this.buildModDto(data);
    // }

    // static buildDtoForUpdate(
    //     modId: string,
    //     data: EditModFormValues,
    // ) {
    //     return {
    //         modId: modId,
    //         data:  {
    //             modId: data.modId ?? "",
    //             modName: data.modName ?? "",
    //             images: data.images ?? [],
    //             desc: data.desc ?? [],
    //             versions: Array.isArray(data.versions) ? data.versions : [],
    //             authors: data.authors,
    //             price: data.price,
    //             contents: data.contents,
    //             dependencies: data.dependencies
    //         }
    //     };
    // }


    // static buildModFormData = (modId: string, updatedData: EditModFormValues): FormData  => {
    //     const formData = new FormData();
    //
    //     formData.append("modId", modId);
    //
    //     if (updatedData.modName) formData.append("modName", updatedData.modName);
    //     if (updatedData.versions) formData.append("versions", JSON.stringify(updatedData.versions));
    //     if (updatedData.price) formData.append("price", updatedData.price.toString());
    //     if (updatedData.contents) formData.append("contents", JSON.stringify(updatedData.contents));
    //     if (updatedData.authors) formData.append("authors", JSON.stringify(updatedData.authors));
    //     if (updatedData.dependencies) formData.append("dependencies", JSON.stringify(updatedData.dependencies));
    //
    //     const images = updatedData.images as UploadedFile[] | [];
    //
    //     // if (images && images.length > 0) {
    //     //     console.log("images: ", images);
    //     //     images.forEach((image) => {
    //     //         console.log("Image: ", image);
    //     //         if (image.isNew && image.fileObject instanceof File) {
    //     //             const file = image.fileObject;
    //     //             let filename = file.name;
    //     //
    //     //             // если имя без расширения — добавить его из MIME-типа
    //     //             if (!/\.[a-zA-Z0-9]+$/.test(filename)) {
    //     //                 const ext = file.type.split("/")[1] || "png";
    //     //                 filename = `${filename}.${ext}`;
    //     //             }
    //     //
    //     //             formData.append("images", file, filename);
    //     //         }
    //     //     })
    //     // }
    //     if (images && images.length > 0) {
    //         const imagesBlock = images as UploadedFile[];
    //         const existingImageUrls = imagesBlock
    //             .filter((img: UploadedFile) => !img.isNew)
    //             .map((img: UploadedFile) => img.url.replace(BACKEND_URL, ""));
    //
    //         formData.append("existingImages", JSON.stringify(existingImageUrls));
    //
    //         // === 2️⃣ Новые файлы
    //         imagesBlock
    //             .filter((img: UploadedFile) => img.isNew && img.fileObject instanceof File)
    //             .forEach(image => {
    //                 const file = image.fileObject!;
    //                 let filename = file.name;
    //
    //                 if (!/\.[a-zA-Z0-9]+$/.test(filename)) {
    //                     const ext = file.type.split("/")[1] || "png";
    //                     filename = `${filename}.${ext}`;
    //                 }
    //
    //                 formData.append("images", file, filename);
    //             });
    //     }
    //
    //     // === Обработка description ===
    //     const descFiles: File[] = [];
    //
    //     console.log("updatedData.desc: ", updatedData.desc);
    //
    //     const descForForm = updatedData.desc?.map((block) => {
    //         const image = block as ImageBlockDto;
    //         if (image.type === EnumDescriptionType.IMAGE && image.data?.file) {
    //             const fileObj = image.data.file as UploadedFile;
    //
    //             // Если это новый файл
    //             if (fileObj.isNew && fileObj.fileObject instanceof File) {
    //                 descFiles.push(fileObj.fileObject);
    //
    //                 // Меняем ссылку на "descFiles[index]"
    //                 return {
    //                     ...image,
    //                     data: {
    //                         ...image.data,
    //                         file: {
    //                             ...fileObj,
    //                             url: `descFiles[${descFiles.length - 1}]`,
    //                             isNew: false, // уже учли в FormData
    //                         },
    //                     },
    //                 };
    //             }
    //
    //             // Старое изображение — не трогаем
    //             return image;
    //         }
    //         return image;
    //     }) ?? [];
    //     console.log("descFiles: ", descFiles);
    //     // Добавляем файлы в FormData
    //     descFiles.forEach((file) => formData.append("descFiles", file));
    //
    //     // Добавляем JSON desc
    //     formData.append("desc", JSON.stringify(descForForm));
    //
    //     return formData;
    // }



}