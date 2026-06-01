import {ContentDto} from "@repo/shared";
import {IContentEntity} from "@backend/database/types/content.interface";
import {ensureId, ensureIsoDate, EntityDtoOptions, mapNested} from "@backend/mappers/utils";
import {logger} from "@backend/app";

export function toContentDtoDynamic(
    content: Partial<IContentEntity>,
    options?: EntityDtoOptions
): Partial<ContentDto> {
    const { requestedFields, nestedFields } = options || {};

    const baseDto = toContentDto(content as IContentEntity) as any;

    if ('modName' in content) {
        baseDto.modName = content.modName;
    }

    if (!requestedFields || requestedFields.length === 0) {
        return baseDto;
    }

    const result: any = {};
    requestedFields.forEach((field) => {
        const value = baseDto[field];
        if (nestedFields && nestedFields[field] && value) {
            result[field] = mapNested(value, nestedFields[field]);
        } else {
            result[field] = value;
        }
    });

    return result;
}

export const toContentDto = (content: Partial<IContentEntity>): ContentDto => {
    void logger.debug("Data: ", "ContentMapper/toContentDto", content);
    return {
        id: ensureId(content),
        contentType: content.contentType!,
        title: content.title || "",
        desc: content.desc || [],
        images: content.images || [],
        modId: ensureId(content.modId),
        price: content.price || 0,
        createdAt: ensureIsoDate(content.createdAt),
        updatedAt: ensureIsoDate(content.updatedAt),
    }
};