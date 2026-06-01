import {z} from "zod";
import {VALIDATION_CONSTANTS} from "../../constants/constants";
import {EnumUserLinks, EnumUserRole} from "../../enums/user.enum";
import {UploadFileSchema} from "../common/file.schema";
import {PaginatedResponseSchema} from "../common/common.schema";


export const UserLinkSchema = z.object({
    type: z.enum(EnumUserLinks),
    url: z.url().or(z.literal("")).optional(),
});

export const BaseUserSchema = z.object({
    id: z.any().transform((v) => {
        if (v && typeof v === 'object' && '_id' in v) return String(v._id);
        return String(v);
    }),
    username: z.string(),
    avatar: z.string(),
    createdAt: z.coerce.date().transform((val) => val.toISOString()),
    updatedAt: z.coerce.date().transform((val) => val.toISOString()),
});

export const SlimUserSchema = BaseUserSchema.extend({
    role: z.enum(EnumUserRole),
});

export const UserSchema = SlimUserSchema.extend({
    modsCount: z.number(),
});

export const MiddleUserSchema = UserSchema.extend({
    email: z.string().optional()
        .or(z.literal(""))
        .transform(val => val === "" ? null : val)
        .nullable(),
    oauth: z.array(z.object({
        provider: z.string(),
        providerId: z.string(),
    })).optional().default([])
})

export const FullUserSchema = MiddleUserSchema.extend({
    links: z.array(UserLinkSchema),
    bio: z.string()
});

export const FullPrivateUserSchema = FullUserSchema.extend({
    oauth: z.array(z.object({
        provider: z.string(),
        providerId: z.string(),
    }))
})


// ================ [CREATE USER] ================ \\
export const CreateUserRequestSchema = z.object({
    username: z.string().min(2, ''),
    avatar: UploadFileSchema.optional(),
    role: z.enum(EnumUserRole).optional().default(EnumUserRole.USER),
    email: z.string().min(2, '').optional(),
    oauth: z.array(z.object({
        provider: z.string(),
        providerId: z.string(),
    })).optional().default([]),
    password: z.string().min(VALIDATION_CONSTANTS.PASSWORD_MIN_LENGTH, "Password is too short"),
});

export const CreateUserPersistenceSchema = CreateUserRequestSchema.extend({
    avatar: z.string().optional()
})

// export const SignUpUserRequestSchema = CreateUserRequestSchema.extend({
//     password: z.string()
// })



export const CreateUserResponseSchema = z.object({
    message: z.string(),
    createdUser: z.object({
        id: z.string(),
        username: z.string(),
        avatar: z.string(),
        role: z.enum(EnumUserRole)
    })
});

// ================ [CREATE USER] ================ \\



// ================ [UPDATE USER] ================ \\
export const UpdateUserRequestSchema = z.object({
    username: z.string().min(VALIDATION_CONSTANTS.USERNAME_MIN_LENGTH).optional(),
    avatar: UploadFileSchema.optional(),
    role: z.enum(EnumUserRole).optional(),
    bio: z.string().max(VALIDATION_CONSTANTS.BIO_MAX_LENGTH, '').optional(),
    links: z.array(UserLinkSchema).optional().default([]),
    email: z.email().optional(),
    updatedAt: z.string().optional(),
    createdAt: z.string().optional(),
});

export const UpdateUserPersistenceSchema = UpdateUserRequestSchema.extend({
    avatar: z.string().optional()
})



export const UpdateUserResponseSchema = z.object({
    message: z.string(),
    updatedUser: z.object({
        id: z.string(),
        username: z.string(),
        avatar: z.string(),
        role: z.enum(EnumUserRole),
        bio: z.string(),
        links: z.array(UserLinkSchema),
        email: z.email()
    })
});
// ================ [UPDATE USER] ================ \\



// ================ [DELETE USER] ================ \\
export const DeleteUserRequestSchema = z.object({
    userId: z.string()
});


export const DeleteUserResponseSchema = z.object({
    message: z.string(),
    deletedUserId: z.string()
});
// ================ [DELETE USER] ================ \\

export const UserListResponseSchema = PaginatedResponseSchema(MiddleUserSchema);

