import {FilterQuery, SortOrder} from "mongoose";
import {ResourceRepository} from "@backend/repositories/resource.repository";
import {
    CreateResourceRequestDto,
    EnumDescriptionType, FullResourceDto,
    FullResourceSchema,
    ResourceListResponseDto,
    ResourceSchema, UpdateResourcePersistenceDto, UpdateResourceRequestDto
} from "@repo/shared";
import {generateId} from "@backend/config/db";
import {FileService} from "@backend/services/file.service";
import {IResourceEntity} from "@backend/database/types/resource.interface";
import {MulterFieldsRequest} from "@backend/middleware/uploadImage";
import {logger} from "@backend/app";
import {CustomError} from "@backend/utils/customError";
import {escapeRegex, getMember, replaceDescFileRefs} from "@backend/utils/utils";
import {UserRepository} from "@backend/repositories/user.repository";
import {contentService} from "@backend/controllers";



export class ResourceService {

    public repository = new ResourceRepository();
    public usersRepository = new UserRepository();

    public async create(dto: CreateResourceRequestDto, imagesFiles: Express.Multer.File[], descFiles: Express.Multer.File[]) {
        const resourceId = generateId();
        const resourceIdStr = resourceId.toString();

        const fileService = new FileService({ folderName: `resources/${dto.type}s` });

        const [imagesUrls, uploadedDescUrls] = await Promise.all([
            imagesFiles.length ? fileService.uploadFiles(imagesFiles, resourceIdStr) : [],
            descFiles.length ? fileService.uploadFiles(descFiles, resourceIdStr, 'desc') : []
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

        if (dto.authors.length > 0) {
            // await this.repository.incrementAuthorsCount(resourceIdStr, authors.length);
            const addedAuthorIds = dto.authors.map(a => typeof a.user === 'string' ? a.user : (a.user as any).id);
            //typeof a.user === 'string' ? a.user : (a.user as any).id
            if (addedAuthorIds.length > 0) {
                await this.usersRepository.incrementResourcesCount(addedAuthorIds, 1);
            }

        }

        const newResource = await this.repository.create({
            ...dto,
            _id: resourceId,
            images: imagesUrls,
            desc: finalDesc,
            authorsCount: dto.authors.length ?? 0
        });

        return newResource;
    }

    public async getAll(query: {resourceStatus?: string, modLoader?: string, serverCore?: string, search?: string, orderBy?: string, javaVersion?: number,  page?: number; limit?: number; authorId?: string, type?: string }) {
        const page = query.page || 1;
        const limit = query.limit || 20;
        const skip = (page - 1) * limit;

        const filter: FilterQuery<IResourceEntity> = {};
        const sort: Record<string, SortOrder> = {};

        if (query.resourceStatus) filter.resourceStatus = query.resourceStatus;
        if (query.modLoader  && !query.modLoader.includes('all')) filter.modLoader = query.modLoader;
        if (query.serverCore && !query.serverCore.includes('all')) filter.serverCore = query.serverCore;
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
        if (query.javaVersion && query.javaVersion != -1) filter.javaVersion = query.javaVersion;

        if (query.type) filter.type = query.type;
        if (query.authorId) {
            filter['authors.user'] = query.authorId;
        }
        const { items, total } = await this.repository.findAll(filter, skip, limit, sort);

        const validatedItems = items.map(item => ResourceSchema.parse(item));

        const data: ResourceListResponseDto = {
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

    public async getResourceDetails(id: string) {
        const resource = await this.repository.findById(id);
        if (!resource) return null;

        return resource; //FullResourceSchema.parse(resource);
    }

    public async getStats(type: string, userId: string) {
        return await this.repository.getStats(type, userId);
    }

    public async updateOld(resourceId: string, dto: UpdateResourceRequestDto, files: MulterFieldsRequest['files']) {
        const existing = await this.repository.findById(resourceId);

        // const existing = await this.repository.findById(resourceId);
        if (!existing) {
            await logger.error(`Resource not found`, 'ResourceService/update');
            throw new CustomError("Resource not found", 404);
        }

        if (dto.type !== existing.type) {
            await logger.error('Changing resource type is not allowed', 'ResourceService/update');
            throw new CustomError("Changing resource type is not allowed", 401);
        }

        const fileService = new FileService({ folderName: `resources/${dto.type}s` });

        const keptImages = (dto.existingImages || []).map(img => img.replace('http://localhost:5000', ''));
        const oldImagesInDb = (existing.images || []).map(img => img.replace('http://localhost:5000', ''));

        const imagesToDelete = oldImagesInDb.filter(url => !keptImages.includes(url));
        if (imagesToDelete.length > 0) {
            await fileService.deleteFiles(imagesToDelete);
        }

        const newFiles = files?.images || [];
        const uploadedUrls = newFiles.length ? await fileService.uploadFiles(newFiles, resourceId) : [];

        const finalImagesArray = [...keptImages, ...uploadedUrls];

        let finalDesc = dto.desc;
        if (dto.desc) {
            const descFiles = files?.descFiles ?? [];
            const uploadedDescUrls = descFiles.length
                ? await fileService.uploadFiles(descFiles, resourceId, 'desc')
                : [];

            finalDesc = replaceDescFileRefs(dto.desc, uploadedDescUrls);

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

        const {
            images: _tmp,
            existingImages: _tmp2,
            newImages: _tmp3,
            authors,
            contents,
            ...cleanFields
        } = dto;

        if (contents) {
            const oldContents = (existing.contents ?? []).map(content => {
                return content.id;
            });
            const newContents = contents ?? [];

            const removedContents = oldContents.filter(el => !newContents.includes(el));
            const addedContents = newContents.filter(el => !oldContents.includes(el));

            await Promise.all([
                ...removedContents.map(id => contentService.bindResource(id, resourceId, -1)),
                ...addedContents.map(id => contentService.bindResource(id, resourceId, 1)),
            ]);
        }

        const updateData: UpdateResourcePersistenceDto = {
            ...cleanFields,
            type: dto.type,
            images: finalImagesArray,
            desc: finalDesc,
            contents: contents,
        } as UpdateResourcePersistenceDto;


        if (authors) {
            updateData.authors = authors.map(a => ({
                user: typeof a.user === 'string' ? a.user : (a.user as any).id,
                role: a.role
            }));

            const oldAuthorIds = (existing.authors || []).map(a =>
                typeof a.user === 'string' ? a.user : (a.user as any).id
            );
            console.log("oldAuthorIds:", oldAuthorIds);
            const newAuthorIds = updateData.authors.map(a => a.user);

            const addedAuthorIds = newAuthorIds.filter(id => !oldAuthorIds.includes(id));
            const removedAuthorIds = oldAuthorIds.filter(id => !newAuthorIds.includes(id));
            console.log("addedAuthorIds:", addedAuthorIds);
            console.log("removedAuthorIds:", removedAuthorIds);
            await this.repository.incrementAuthorsCount(resourceId, authors.length);
            if (addedAuthorIds.length > 0) {
                await this.usersRepository.incrementResourcesCount(addedAuthorIds, 1);
            }
            if (removedAuthorIds.length > 0) {
                await this.usersRepository.incrementResourcesCount(removedAuthorIds, -1);
            }
        }

        return await this.repository.update(resourceId, updateData);

    }

    public async update(
        resourceOrId: IResourceEntity | string,
        dto: UpdateResourceRequestDto,
        files: MulterFieldsRequest['files']
    ) {
        // 1. Разрешаем сущность: если строка — идем в репозиторий, если объект — берем его
        const existing = typeof resourceOrId === 'string'
            ? await this.repository.findById(resourceOrId)
            : resourceOrId;

        if (!existing) {
            const fallbackId = typeof resourceOrId === 'string' ? resourceOrId : resourceOrId?.id;
            await logger.error(`Resource with id ${fallbackId} not found`, 'ResourceService/update');
            throw new CustomError("Resource not found", 404);
        }

        // 2. Вытаскиваем строковый ID, так как он гарантированно нужен ниже для путей файлов и биндингов
        const resolvedId = existing.id || existing._id.toString();

        // Дальше идет твоя чистая бизнес-логика, заменяем везде `resourceId` на `resolvedId`
        if (dto.type !== existing.type) {
            await logger.error('Changing resource type is not allowed', 'ResourceService/update');
            throw new CustomError("Changing resource type is not allowed", 401);
        }

        const fileService = new FileService({ folderName: `resources/${dto.type}s` });

        const keptImages = (dto.existingImages || []).map(img => img.replace('http://localhost:5000', ''));
        const oldImagesInDb = (existing.images || []).map(img => img.replace('http://localhost:5000', ''));

        const imagesToDelete = oldImagesInDb.filter(url => !keptImages.includes(url));
        if (imagesToDelete.length > 0) {
            await fileService.deleteFiles(imagesToDelete);
        }

        const newFiles = files?.images || [];
        const uploadedUrls = newFiles.length ? await fileService.uploadFiles(newFiles, resolvedId) : [];

        const finalImagesArray = [...keptImages, ...uploadedUrls];

        let finalDesc = dto.desc;
        if (dto.desc) {
            const descFiles = files?.descFiles ?? [];
            const uploadedDescUrls = descFiles.length
                ? await fileService.uploadFiles(descFiles, resolvedId, 'desc')
                : [];

            finalDesc = replaceDescFileRefs(dto.desc, uploadedDescUrls);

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

        const {
            images: _tmp,
            existingImages: _tmp2,
            newImages: _tmp3,
            authors,
            contents,
            ...cleanFields
        } = dto;

        if (contents) {
            const oldContents = (existing.contents ?? []).map(content => content.id);
            const newContents = contents ?? [];

            const removedContents = oldContents.filter(el => !newContents.includes(el));
            const addedContents = newContents.filter(el => !oldContents.includes(el));

            await Promise.all([
                ...removedContents.map(id => contentService.bindResource(id, resolvedId, -1)),
                ...addedContents.map(id => contentService.bindResource(id, resolvedId, 1)),
            ]);
        }

        const updateData: UpdateResourcePersistenceDto = {
            ...cleanFields,
            type: dto.type,
            images: finalImagesArray,
            desc: finalDesc,
            contents: contents,
        } as UpdateResourcePersistenceDto;

        if (authors) {
            updateData.authors = authors.map(a => ({
                user: typeof a.user === 'string' ? a.user : (a.user as any).id,
                role: a.role
            }));

            const member = getMember(existing, updateData.authors[0].user);

// TypeScript автоматически поймет, что в переменной member (если он найден)
// поле user будет объектом, так как мы передали existing (IResourceEntity)
            if (member) {
                console.log(member.role);
                console.log(member.user.id); // TS не будет ругаться
            }
            const oldAuthorIds = (existing.authors || []).map(a =>
                typeof a.user === 'string' ? a.user : (a.user as any).id
            );

            const newAuthorIds = updateData.authors.map(a => a.user);

            const addedAuthorIds = newAuthorIds.filter(id => !oldAuthorIds.includes(id));
            const removedAuthorIds = oldAuthorIds.filter(id => !newAuthorIds.includes(id));

            await this.repository.incrementAuthorsCount(resolvedId, authors.length);
            if (addedAuthorIds.length > 0) {
                await this.usersRepository.incrementResourcesCount(addedAuthorIds, 1);
            }
            if (removedAuthorIds.length > 0) {
                await this.usersRepository.incrementResourcesCount(removedAuthorIds, -1);
            }
        }

        // Репозиторий делает свой финальныйupdateOne/findByIdAndUpdate, используя строковый ID.
        // Это нормально — здесь происходит запись. Но первый findById мы успешно пропустили!
        return await this.repository.update(resolvedId, updateData);
    }

    private extractUrlsFromDesc(desc: any[]): string[] {
        return desc
            .filter(block => block.type === 'image' && block.data?.url)
            .map(block => block.data.url);
    }

    public async delete(resourceId: string) {
        const existing = await this.repository.delete(resourceId);

        if (!existing) {
            await logger.error(`Resource with id ${resourceId} not found`, 'ResourceService/delete');
            throw new CustomError("Resource not found", 404);
        }
        const fileService = new FileService({ folderName: `resources/${existing.type}s/` });

        const files = await fileService.getFiles();
        console.log('files: ', files);
        if (files.length > 0) {
            await fileService.deleteFiles(files);
            await logger.info(`Удаление файлов ресурса ${resourceId}`, 'ResourceService/delete');
        }

        if (existing.authors.length > 0) {
            existing.authors.forEach((author: any) => {
                console.log("author: ", author);
            });



            const oldAuthorIds = (existing.authors || []).map(a =>
                (a.user as any)._id.toString()
            );
            console.log("oldAuthorIds:", oldAuthorIds );
            if (oldAuthorIds.length > 0) {
                await this.usersRepository.incrementResourcesCount(oldAuthorIds, -1);
            }
        }
        if (existing.contents.length > 0) {
            await Promise.all([
                ...existing.contents.map(c => contentService.bindResource(c.id, resourceId, -1)),
            ]);

        }

        return existing._id.toString();

    }


}