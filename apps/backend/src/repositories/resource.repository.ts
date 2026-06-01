import {FilterQuery, SortOrder, Types} from "mongoose";
import {CreateResourceRequestDto, UpdateResourcePersistenceDto, UpdateResourceRequestDto} from "@repo/shared";
import { UpdateQuery } from 'mongoose';

// type ResourceCreateInput = Omit<Partial<IResourceEntity>, 'images'> & {
//     _id: Types.ObjectId;
//     images?: string[];
// };
import { Model } from 'mongoose';
import {IResourceEntity} from "@backend/database/types/resource.interface";
import {ResourceModel} from "@backend/database/models";
import {logger} from "@backend/app";

type ResourceCreateInput = Omit<CreateResourceRequestDto, 'images'> & {
    _id: Types.ObjectId;
    images: string[]; // Теперь это строго массив строк
    authorsCount?: number;
};

export class ResourceRepository {

    public async create(data: ResourceCreateInput): Promise<IResourceEntity> {
        const newResource = await ResourceModel.create(data);
        return newResource.toObject();
    }


    public async findAll(filter: FilterQuery<IResourceEntity>, skip: number, limit: number, sort: Record<string, SortOrder>): Promise<{
        items: Array<IResourceEntity & {id: string}>;
        total: number;
    }> {
        const [items, total] = await Promise.all([
            ResourceModel.find(filter)
                .sort(sort)
                .skip(skip)
                .limit(limit)
                .lean(),
            ResourceModel.countDocuments(filter)
        ]);

        const finalItems = items.map(item => ({
            ...item,
            id: item._id.toString(), // Добавляем id вручную перед отправкой в сервис
            contents: (item.contents || []).map((c: any) =>
                typeof c === 'string' ? c : c._id?.toString() ?? c.toString()
            )
        }));

        return {
            items: finalItems,
            total
        }
    }

    public normalizeUser(user: any) {
        return {
            ...user,
            id: String(user._id),
        };
    }

    public normalizeContent(content: any) {
        return {
            ...content,
            id: String(content._id),
        };
    }
    public async findById(id: string): Promise<IResourceEntity | null> {
        const resource = await ResourceModel.findById(id)
            .populate('authors.user')
            .populate('contents')
            .lean();

        if (!resource) return null;

        resource.authors = resource.authors.map(a => ({
            ...a,
            user: this.normalizeUser(a.user)
        }));

        resource.contents = resource.contents.map(c => ({
            ...c,
            id: this.normalizeContent(c),
        }))

        return {
            ...resource,
            id: resource._id.toString()
        };
    }

    public async findBySlug(slug: string): Promise<IResourceEntity | null> {
        return await ResourceModel.findOne({ slug })
            .populate('authors.user')
            .populate('contents')
            .lean() as unknown as IResourceEntity | null;
    }

    public async getStats(type: string, userId: string) {
        const [facetResult, typeGroups] = await Promise.all([
            ResourceModel.aggregate([
                { $match: { type: type, "authors.user": new Types.ObjectId(userId) } },
                {
                    $facet: {
                        total:    [{ $count: "count" }],
                        paid:     [{ $match: { price: { $gt: 0 } } }, { $count: "count" }],
                        free:     [{ $match: { price: 0 } }, { $count: "count" }],
                        avgPrice: [{ $match: { price: { $gt: 0 } } }, { $group: { _id: null, avg: { $avg: "$price" } } }]
                    }
                }
            ]),
            ResourceModel.aggregate([
                { $match: { "authors.user": new Types.ObjectId(userId) } },
                { $group: { _id: "$type", count: { $sum: 1 } } }
            ])
        ]);

        const result = facetResult[0];

        return {
            total:    result.total[0]?.count || 0,
            paid:     result.paid[0]?.count || 0,
            free:     result.free[0]?.count || 0,
            avgPrice: Math.round((result.avgPrice[0]?.avg || 0) * 100) / 100,
            byType:   Object.fromEntries(typeGroups.map(({ _id, count }) => [_id, count]))
        };
    }

    public async update(id: string, data: UpdateResourcePersistenceDto) {
        const { id: _, ...updateFields } = data as any;

        const updatedDocument = await ResourceModel.findByIdAndUpdate(
            id,
            { $set: updateFields },
            {
                new: true,
                runValidators: true,
                lean: true
            }
        ).populate('authors.user') // <--- КРИТИЧЕСКИ ВАЖНО: подтягиваем данные юзеров
            .populate('contents');

        if (!updatedDocument) {
            return null;
        }

        return {
            ...updatedDocument,
            id: updatedDocument._id.toString()
        } as IResourceEntity;
    }

    public async incrementAuthorsCount(id: string, amount: number) {
        const rs = await ResourceModel.findByIdAndUpdate(
            id,
            { $set: { authorsCount: amount } },
            { new: true }
        );
        return rs;
    }

    public async delete(id: string) {
        //TODO: В конце разработки заменить на findByIdAndDelete
        const resource = await ResourceModel.findByIdAndDelete(id)
            .populate('authors.user')
            .populate('contents')
            .lean();

        if (!resource) return null;

        return resource;
    }


    async pushContent(resourceId: string, contentId: string): Promise<void> {
        await ResourceModel.findByIdAndUpdate(
            resourceId,
            { $push: { contents: contentId } }
        );
        await logger.info(`Добавление контента ${contentId} к ресурсу ${resourceId}`, 'ResourceRepository/pushContent');

    }

    async pullContent(resourceId: string, contentId: string): Promise<void> {
        await ResourceModel.findByIdAndUpdate(
            resourceId,
            { $pull: { contents: contentId } }
        )
        await logger.info(`Удаление контента ${contentId} из ресурса ${resourceId}`, 'ResourceRepository/pullContent');
    }


}