import {FilterQuery, SortOrder} from "mongoose";
import {
    ContentListResponseDto,
    ContentSchema,
    CreateContentRequestDto,
    EnumDescriptionType,
    FullContentSchema, UpdateContentPersistenceDto, UpdateContentRequestDto
} from "@repo/shared";
import {IResourceEntity} from "@backend/database/types/resource.interface";
import {contentRepository, resourceRepository} from "@backend/services/index";
import {logger} from "@backend/app";
import {CustomError} from "@backend/utils/customError";
import {generateId} from "@backend/config/db";
import {FileService} from "@backend/services/file.service";
import {MulterFieldsRequest} from "@backend/middleware/uploadImage";
import {escapeRegex, replaceDescFileRefs} from "@backend/utils/utils";
import {toContentDto} from "@backend/mappers";
import {ResourceService} from "@backend/services/resource.service";


export class ContentService {
    private readonly repository = contentRepository;
    public readonly resourceRepository = resourceRepository;

    public readonly resourceService = new ResourceService();

    // async getAllByUserIdWithModName(userId: string) {
    //     return this.contentRepository.findAllByUserIdWithModName(userId);
    // }

    public async getStats(userId?: string) {
        return await this.repository.getStats(userId);
    }

    async getAll(query: {
        page?: number;
        limit?: number;
        resourceId?: string | null,
        creatorId?: string | null,
        type?: string,
        search?: string,
        orderBy?: string,
        contentStatus?: string,
    }) {
        // return this.contentRepository.findAll(fieldsArray, populateFields);
        const page = query.page || 1;
        const limit = query.limit || 20;
        const skip = (page - 1) * limit;

        const filter: FilterQuery<IResourceEntity> = {};
        const sort: Record<string, SortOrder> = {};

        if (query.type && !query.type.includes('all')) filter.contentType = query.type;
        if (query.resourceId || query.resourceId === null) {
            filter['resourceId'] = query.resourceId;
        }
        if (query.creatorId || query.creatorId === null) {
            filter['creatorId'] = query.creatorId;
        }
        if (query.search) {
            const search = escapeRegex(query.search)

            filter.$or = [
                { name: { $regex: search, $options: 'i' } },
                { slug: { $regex: search, $options: 'i' } }
            ]
        }

        if (query.orderBy && query.orderBy !== 'default') {
            const [field, order] = query.orderBy.split('_'); // price_asc

            const direction = order === 'asc' ? 1 : -1;

            sort[field] = direction;
        }

        if (query.contentStatus && !query.contentStatus.includes('all')) filter.contentStatus = query.contentStatus;

        const { items, total } = await this.repository.findAll(filter, skip, limit, sort);

        // Маппим каждый элемент через облегченную схему (для каталога)
        const validatedItems = items.map(item => ContentSchema.parse(item));

        const data: ContentListResponseDto = {
            items: validatedItems,
            meta: {
                total: total,
                page: page,
                pages: Math.ceil(total / limit),
                limit: limit
            }
        };
        return data;
    }

    async getAllByUser(userId: string, fieldsArray?: string[], populateFields?: string[]) {
        return this.repository.findAllByUserId(userId, fieldsArray, populateFields);
    }

    async getById(contentId: string) {
        // const content = await this.repository.findById(contentId, fieldsArray, populateFields);
        // if (!content) {
        //     void logger.error(`Content with id={${contentId}} nor found`, `ContentService/getById`);
        //     throw new CustomError(`Content with ID ${contentId} not found`, 404);
        // }
        // return content;

        const content = await this.repository.findById(contentId);

        if (!content) return null;

        return FullContentSchema.parse(content);
    }

    /**
     * Get all contents by modId
     * @param userId - Unique identifier of the user (e.g., 'tmi')
     * @param dto - wip
     * @param imagesFiles - wip
     * @param descFiles - wip
     */
    async create(userId: string, dto: CreateContentRequestDto, imagesFiles: Express.Multer.File[], descFiles: Express.Multer.File[]) {
        const parentResource = await this.resourceRepository.findById(dto.resourceId);

        if (!parentResource) {
            // throw new CustomError(`Resource with ID ${dto.resourceId} not found`, 404);
            await logger.error('Resource not found', 'ResourceService/update', {resourceId: dto.resourceId});
            throw new CustomError(`Resource with ID ${dto.resourceId} not found`, 404);
        }

        const contentId = generateId();
        const contentIdStr = contentId.toString();

        const fileService = new FileService({folderName: `contents`});

        const [imagesUrls, uploadedDescUrls] = await Promise.all([
            imagesFiles.length ? fileService.uploadFiles(imagesFiles, contentIdStr) : [],
            descFiles.length ? fileService.uploadFiles(descFiles, contentIdStr, 'desc') : []
        ]);

        const descFileMap: Record<string, string> = {};

        if (descFiles.length) {
            descFiles.forEach((_, idx) => {
                descFileMap[`descFiles[${idx}]`] = uploadedDescUrls[idx];
            });
        }

        const finalDesc = dto.desc.map(block => {
            if (block.type === EnumDescriptionType.IMAGE && typeof block.data.file === "object") {
                const fileRef = block.data.file.url;

                if (typeof fileRef === "string" && fileRef in descFileMap) {
                    return {
                        ...block,
                        data: {
                            ...block.data,
                            file: {
                                ...block.data.file,
                                url: descFileMap[fileRef],
                                isNew: false
                            }
                        }
                    }
                }
            }
            return block;
        });

        const newContent = await this.repository.create({
            ...dto,
            _id: contentId,
            resourceId: dto.resourceId,
            creatorId: userId,
            images: imagesUrls,
            desc: finalDesc
        });

        await this.resourceRepository.pushContent(dto.resourceId, newContent._id.toString());


        return newContent;
    }

    // async update(contentId: string, contentData: UpdateContentDto): Promise<IContentDoc | null> {
    //     const updated: IContentDoc | null = await this.contentRepository.update(contentId, contentData);
    //     if (!updated) {
    //         throw new CustomError(`Content with ID ${contentId} not found`, 404);
    //     }
    //     return updated;
    // }


    async update(contentId: string, dto: UpdateContentRequestDto, files: MulterFieldsRequest["files"]) {
        const existing = await this.repository.findById(contentId);
        if (!existing) {
            void logger.error(`Content with id={${contentId}} nor found`, `ContentService/update`);
            throw new CustomError("Content not found", 404);
        }

        console.log("dto: ", dto);

        const fileService = new FileService({ folderName: `contents` });

        // --- 3. ОБРАБОТКА ИЗОБРАЖЕНИЙ (Gallery) ---
        // Нам нужны только URL тех картинок, которые юзер ОСТАВИЛ (из existingImages)
        const keptImages = (dto.existingImages || []).map(img => img.replace('http://localhost:5000', ''));
        const oldImagesInDb = (existing.images || []).map(img => img.replace('http://localhost:5000', ''));

        // Находим и удаляем из хранилища то, что юзер убрал из списка
        const imagesToDelete = oldImagesInDb.filter(url => !keptImages.includes(url));
        if (imagesToDelete.length > 0) {
            await fileService.deleteFiles(imagesToDelete);
        }

        // Загружаем новые файлы, если они есть
        const newFiles = files?.images || [];
        const uploadedUrls = newFiles.length ? await fileService.uploadFiles(newFiles, contentId) : [];

        // Собираем финальный массив строк-ссылок
        const finalImagesArray = [...keptImages, ...uploadedUrls];

        // --- 4. ОБРАБОТКА ОПИСАНИЯ (Blocks) ---
        let finalDesc = dto.desc;
        if (dto.desc) {
            const descFiles = files?.descFiles ?? [];
            const uploadedDescUrls = descFiles.length
                ? await fileService.uploadFiles(descFiles, contentId, 'desc')
                : [];

            // Заменяем временные метки в блоках на реальные URL загруженных файлов
            finalDesc = replaceDescFileRefs(dto.desc, uploadedDescUrls);

            // Чистим старые файлы из описания, которые были удалены в редакторе
            if (existing.desc) {
                const getDescUrls = (desc: any[]) => desc
                    .filter(b => b.type === EnumDescriptionType.IMAGE && b.data?.file?.url)
                    .map(b => String(b.data.file.url).replace('http://localhost:5000', ''));

                const oldDescFiles = getDescUrls(existing.desc);
                const newDescFiles = getDescUrls(finalDesc);

                const removedDescFiles = oldDescFiles.filter(url => !newDescFiles.includes(url));
                if (removedDescFiles.length > 0) {
                    await fileService.deleteFiles(removedDescFiles);
                }
            }
        }

        // --- 5. ПОДГОТОВКА ДАННЫХ ДЛЯ РЕПОЗИТОРИЯ (Persistence) ---
        // Мы деструктурируем DTO, чтобы исключить поля, которые мешают TypeScript
        // или не нужны в БД (images-объекты, existingImages, newImages)
        const {
            images: _tmp,
            existingImages: _tmp2,
            newImages: _tmp3,
            ...cleanFields
        } = dto;

        const updateData: UpdateContentPersistenceDto = {
            ...cleanFields,
            images: finalImagesArray,  // Наш чистый массив строк
            desc: finalDesc,           // Обработанное описание
        } as UpdateContentPersistenceDto;

        const existingResId = typeof existing.resourceId === 'string' ? existing.resourceId : existing.resourceId?.id.toString();
        if (existingResId && dto.resourceId && existingResId !== dto.resourceId) {
            // await this.bindResource(contentId, dto.resourceId, 1);
            // await this.bindResource(contentId, existingResId, -1);
            await this.resourceRepository.pullContent(existingResId, contentId);
            await this.resourceRepository.pushContent(dto.resourceId, contentId);
        }

        // 7. Сохранение в БД
        return await this.repository.update(contentId, updateData);
    }


    async delete(contentId: string) {
        const existing = await this.repository.delete(contentId);

        if (!existing) {
            await logger.error(`Resource with id ${contentId} not found`, 'ResourceService/delete');
            throw new CustomError("Resource not found", 404);
        }


        const fileService = new FileService({ folderName: `contents/` });
        const files = await fileService.getFiles(contentId);
        console.log('files: ', files);
        if (files.length > 0) {
            await fileService.deleteFiles(files);
            await logger.info(`Удаление файлов контента ${contentId}`, 'ContentService/delete');
        }

        const resId = existing.resourceId;
        if (resId !== null) {
            // await this.bindResource(contentId, existing?.resourceId?.id.toString() ?? '', -1);
            await this.resourceRepository.pullContent((resId as any)._id.toString(), contentId);
        }

    }

    async bindResource(contentId: string, resourceId: string, delta: 1 | -1) {
       return this.repository.bindResource(contentId, resourceId, delta);
    }
}