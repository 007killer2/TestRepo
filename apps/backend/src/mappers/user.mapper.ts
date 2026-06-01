import {FullUserDto} from "@repo/shared";
import {IUserEntity} from "@backend/database/types/user.interface";
import {ensureId, ensureIsoDate, EntityDtoOptions, mapNested} from "@backend/mappers/utils";
import {logger} from "@backend/app";

export function toUserDtoDynamic(
    user: Partial<IUserEntity>,
    options?: EntityDtoOptions
): Partial<FullUserDto> {
    const { requestedFields, nestedFields } = options || {};

    const baseDto = toUserDto(user);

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

export function toUserDto(user: Partial<IUserEntity>): FullUserDto {
    void logger.debug("Data: ", "UserMapper/toUserDto", user);
    return {
        id: ensureId(user) || '',
        username: user.username || '',
        avatar: user.avatar || '',
        links: user.links || [],
        // mods: (user.mods || []).map(ensureId),
        role: user.role || 'user',
        modsCount: user.modsCount || 0,
        email: user.email || "",
        bio: user.bio || '',
        oauth: user.oauth || [],
        createdAt: ensureIsoDate(user.createdAt),
        updatedAt: ensureIsoDate(user.updatedAt),
    };
}
//
// export type UserFields =
//     | 'id' | 'username' | 'avatar' | 'links' | 'mods' | 'role' | 'bio'
//     | 'email' | 'createdAt' | 'updatedAt';
//
// export function toUserDtoOpt(user: IUserDoc, fields: UserFields[] = [
//     'id','username','avatar','links','mods','role','bio'
// ]): Partial<UserResponseDto> {
//     const out: Partial<UserResponseDto> = {};
//
//     for (const f of fields) {
//         switch (f) {
//             case 'id':
//                 out.id = user._id?.toString() ?? '';
//                 break;
//             case 'mods':
//                 out.mods = (user.mods ?? []).map(m => m.toString());
//                 break;
//             case 'createdAt':
//                 if (user.createdAt) out.createdAt = user.createdAt.toISOString();
//                 break;
//             case 'updatedAt':
//                 if (user.updatedAt) out.updatedAt = user.updatedAt.toISOString();
//                 break;
//             case 'email':
//                 if (user.email) out.email = user.email;
//                 break;
//             default:
//                 // @ts-expect-error safe assignment for remaining fields
//                 out[f as keyof PrivateUserDto] = (user as any)[f];
//         }
//     }
//
//     return out;
// }
