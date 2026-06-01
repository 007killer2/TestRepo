import {IModDoc} from "@backend/database/types";
import {ensureId, ensureIsoDate, EntityDtoOptions, mapNested} from "@backend/mappers/utils";
import {BaseResourceDto} from "@repo/shared";
import {logger} from "@backend/app";


export function toModDtoDynamic(
    mod: Partial<IModDoc>,
    options?: EntityDtoOptions
): Partial<BaseResourceDto> {
    const { requestedFields, nestedFields } = options || {};

    const baseDto = toModDto(mod);

    if (!requestedFields || requestedFields.length === 0) {
        return baseDto;
    }

    const result: any = {};
    requestedFields.forEach((field) => {
        const value = (baseDto as any)[field];

        if (nestedFields && nestedFields[field] && value) {
            if (Array.isArray(value)) {
                result[field] = value.map(item =>
                    typeof item === 'object'
                        ? mapNested(item, nestedFields[field])
                        : item
                );
            } else if (typeof value === 'object') {
                result[field] = mapNested(value, nestedFields[field]);
            }
        } else {
            result[field] = value;
        }
    });

    return result;
}

export function toModDto(mod: Partial<IModDoc>): BaseResourceDto {
    void logger.debug("Data: ", "ModMapper/toModDto", mod);
    return {
        id: ensureId(mod),
        modId: mod.modId || "",
        modName: mod.modName || "",
        desc: mod.desc || [],
        versions: mod.versions || [],
        images: (mod.images || []).map(ensureId),
        price: mod.price || 0,
        dependencies: (mod.dependencies || []).map(dep => ({ ...dep })),
        authors: (mod.authors || []).map(author => ({
            userId: ensureId(author.userId),
            role: author.role
        })),
        contents: (mod.contents || []).map(ensureId),
        createdAt: ensureIsoDate(mod.createdAt),
        updatedAt: ensureIsoDate(mod.updatedAt),
    }
}