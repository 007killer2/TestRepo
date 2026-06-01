import {FilterQuery, SortOrder, Types} from "mongoose";
import {CreateContentRequestDto, UpdateContentPersistenceDto} from "@repo/shared/dist";
import {IContentEntity} from "@backend/database/types/content.interface";
import ContentModel from "@backend/database/models/content.model";
import {ModModel} from "@backend/database/models";
import {logger} from "@backend/app";
import {CustomError} from "@backend/utils/customError";

type ContentCreateInput = Omit<CreateContentRequestDto, 'images'> & {
    _id: Types.ObjectId;
    creatorId: string;
    images: string[];
}
export class ContentRepository {


    async getStats(userId?: string) {
        const [facetResult, typeGroups] = await Promise.all([
            ContentModel.aggregate([
                { $match: userId ? { "creatorId": new Types.ObjectId(userId) } : {} },
                {
                    $facet: {
                        total:    [{ $count: "count" }],
                        paid:     [{ $match: { price: { $gt: 0 } } }, { $count: "count" }],
                        free:     [{ $match: { price: 0 } }, { $count: "count" }],
                        avgPrice: [{ $match: { price: { $gt: 0 } } }, { $group: { _id: null, avg: { $avg: "$price" } } }]
                    }
                }
            ]),
            ContentModel.aggregate([
                { $match: userId ? { "creatorId": new Types.ObjectId(userId) } : {} },
                { $group: { _id: "$contentType", count: { $sum: 1 } } }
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
    async findAll(filter: FilterQuery<IContentEntity>, skip: number, limit: number, sort: Record<string, SortOrder>) {
       const [items, total] = await Promise.all([
           ContentModel.find(filter)
               .populate("resourceId")
               .populate("creatorId")
               .sort(sort)
               .skip(skip)
               .limit(limit)
               .lean(),
           ContentModel.countDocuments(filter)
       ]);

        const finalItems = items.map(item => ({
            ...item,
            id: item._id.toString(),
            // Защита для creatorId (на случай, если он тоже может быть null)
            creatorId: item.creatorId ? {
                ...item.creatorId,
                id: String((item.creatorId as any)._id)
            } : null,

            // Защита для resourceId
            resourceId: item.resourceId ? {
                ...item.resourceId,
                id: String((item.resourceId as any)._id)
            } : null,
        }));
        return {
            items: finalItems,
            total
        }
    }

    public async findById(id: string): Promise<IContentEntity | null> {
        const content = await ContentModel.findById(id)
            .populate("resourceId")
            .populate("creatorId")
            .lean();

        if (!content) return null;

        const formattedContent = {
            ...content,
            id: String(content._id),
            creatorId: content.creatorId ? {
                ...content.creatorId,
                id: String((content.creatorId as any)._id)
            } : null,

            // Защита для resourceId
            resourceId: content.resourceId ? {
                ...content.resourceId,
                id: String((content.resourceId as any)._id)
            } : null,
        };

        return formattedContent;
    }

    async findAllByUserId(userId: string, fieldsArray?: string[], populateFields?: string[]): Promise<Partial<IContentEntity>[]> {
        const mods = await ModModel.find(
            { authors: userId },
            { contents: 1 }
        ).lean();

        const contentIds = mods.flatMap(m => m.contents);

        let query: any = ContentModel.find({ _id: { $in: contentIds } });

        if (fieldsArray?.length) {
            const projection: Record<string, 1> = {};
            fieldsArray.forEach(f => {
                projection[f === 'id' ? '_id' : f] = 1;
            });
            query = query.select(projection);
        }

        if (populateFields?.length) {
            populateFields.forEach(field => {
                query = query.populate(field);
            });
        }
        return query.lean().exec();
    }

    async create(data: ContentCreateInput): Promise<IContentEntity> {
        const newContent = await ContentModel.create(data);
        return newContent.toObject();
    }

    async update(id: string, data: UpdateContentPersistenceDto): Promise<IContentEntity | null> {
        const {id: _, ...updateFields} = data as any;

        const updatedDocument = await ContentModel.findByIdAndUpdate(
            id,
            { $set: updateFields},
            {
                new: true,
                runValidators: true,
                lean: true
            }
        );

        if (!updatedDocument) {
            return null;
        }

        return {
            ...updatedDocument,
            id: updatedDocument._id.toString()
        } as IContentEntity;
    }

    async delete(id: string) {
        const deletedContent  = await ContentModel.findByIdAndDelete(id);
        if (!deletedContent) {
            void logger.info(`Content with ID ${id} not found`, "ContentRepository/delete");
            throw new CustomError(`Content with ID ${id} not found`, 404);
        }

        // await ModModel.findByIdAndUpdate(deletedContent.modId, {
        //     $pull: { contents: deletedContent._id }
        // });

        return deletedContent;

    }

    async bindResource(contentId: string, resourceId: string, delta: 1 | -1) {
        const existing = await ContentModel.findByIdAndUpdate(contentId, {
            $set: {resourceId: delta === 1 ? resourceId : null},
        });


        return existing;

    }



}