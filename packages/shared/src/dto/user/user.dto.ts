import {z} from "zod";
import {DtoMixin} from "../base.dto";
import {
    BaseUserSchema,
    CreateUserPersistenceSchema,
    CreateUserRequestSchema,
    CreateUserResponseSchema,
    DeleteUserRequestSchema, DeleteUserResponseSchema, FullPrivateUserSchema,
    FullUserSchema, MiddleUserSchema,
    SlimUserSchema,
    UpdateUserPersistenceSchema,
    UpdateUserRequestSchema,
    UpdateUserResponseSchema,
    UserLinkSchema,
    UserListResponseSchema,
    UserSchema
} from "../../schemas/user/user.schema";



export const BaseUserDtoSchema = DtoMixin.extend(BaseUserSchema.shape);
export const SlimUserDtoSchema = DtoMixin.extend(SlimUserSchema.shape);
export const UserDtoSchema     = DtoMixin.extend(UserSchema.shape);
export const FullUserDtoSchema = DtoMixin.extend(FullUserSchema.shape);
export const FullPrivateUserDtoSchema = DtoMixin.extend(FullPrivateUserSchema.shape);
export type UserLinkDto = z.infer<typeof UserLinkSchema>;
export type BaseUserDto = z.infer<typeof BaseUserDtoSchema>;

export type SlimUserDto = z.infer<typeof SlimUserDtoSchema>;
export type UserDto = z.infer<typeof UserDtoSchema>;
export type MiddleUserDto = z.infer<typeof MiddleUserSchema>;
export type FullUserDto = z.infer<typeof FullUserDtoSchema>;
export type FullPrivateUserDto = z.infer<typeof FullPrivateUserDtoSchema>;
export type UserListResponseDto = z.infer<typeof UserListResponseSchema>;


export type CreateUserFormValues = z.input<typeof CreateUserRequestSchema>;
export type CreateUserRequestDto = z.output<typeof CreateUserRequestSchema>;
export type CreateUserPersistenceDto = z.output<typeof CreateUserPersistenceSchema>;
// export type CreateAuthUserRequestDto = z.infer<typeof CreateAuthUserRequestSchema>
export type CreateUserResponseDto = z.infer<typeof CreateUserResponseSchema>;

export type UpdateUserFormValues = z.input<typeof UpdateUserRequestSchema>;
export type UpdateUserRequestDto = z.output<typeof UpdateUserRequestSchema>;
export type UpdateUserPersistenceDto = z.infer<typeof UpdateUserPersistenceSchema>;
export type UpdateUserResponseDto = z.infer<typeof UpdateUserResponseSchema>;

export type DeleteUserRequestDto = z.infer<typeof DeleteUserRequestSchema>;
export type DeleteUserResponseDto = z.infer<typeof DeleteUserResponseSchema>;
