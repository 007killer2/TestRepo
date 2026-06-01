import {z} from "zod";
import {VALIDATION_CONSTANTS} from "../../constants/constants";
import {EnumUserRole} from "../../enums/user.enum";


//
// export const SignUpSchema = z.object({
//     username: z.string().min(2, "Username is too short"),
//     // email: z.email("Invalid email").regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/).optional(),
//     email: z.union([
//         z.email("Invalid email").regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/),
//         z.literal("")
//     ]).optional(),
//     password: z.string().min(8, "Password is too short"),
//     confirmPassword: z.string().min(8, "Password is too short"),
//
// }).refine((data) => data.password === data.confirmPassword, {
//     message: "Пароли не совпадают",
//     path: ["confirmPassword"],
// });
//
// export type SignUpFormValues = z.infer<typeof SignUpSchema>;
//
//
// export const SignInSchema = z.object({
//     usernameOrEmail: z.string().min(2, "Username is too short"),
//     password: z.string().min(8, "Password is too short"),
//     rememberMe: z.boolean().optional()
// }).refine((data) => data.usernameOrEmail.includes("@"), {
//
// });
//
// export type SignInFormValues = z.infer<typeof SignInSchema>;

// ================ [SIGN UP] ================ \\
const SignUpShape = {
    username: z.string().min(VALIDATION_CONSTANTS.USERNAME_MIN_LENGTH, "Username is too short"),
    email: z.union([
        z.email("Invalid email").regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/),
        z.literal("")
    ]).optional(),
    password: z.string().min(VALIDATION_CONSTANTS.PASSWORD_MIN_LENGTH, "Password is too short"),
};

// 2. СХЕМА ДЛЯ БЭКЕНДА (Только то, что нужно в базу)
// Она вообще не знает про confirmPassword, поэтому не выдаст ошибку
export const BackendSignUpSchema = z.object(SignUpShape);

// 3. СХЕМА ДЛЯ ФРОНТЕНДА (Расширяем бэкенд-схему)
export const SignUpRequestSchema = BackendSignUpSchema.extend({
    confirmPassword: z.string().min(VALIDATION_CONSTANTS.PASSWORD_MIN_LENGTH, "Password is too short"),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Пароли не совпадают",
    path: ["confirmPassword"],
});

// Типы для IDE
export type SignUpFormValues = z.infer<typeof SignUpRequestSchema>; // Для фронта
export type SignUpRequestDto = z.infer<typeof BackendSignUpSchema>; // Для бэка

export const SignUpResponseSchema = z.object({
    message: z.string(),
    authorizedUser: z.object({
        id: z.string(),
        username: z.string(),
        role: z.enum(EnumUserRole),
        avatar: z.string()
    }),
    accessToken: z.string(),
    sessionId: z.string()
});
export type SignUpResponseDto = z.infer<typeof SignUpResponseSchema>;
// ================ [SIGN UP] ================ \\


// ================ [SIGN IN] ================ \\
export const SignInRequestSchema = z.object({
    usernameOrEmail: z.string(),
    password: z.string(),
    rememberMe: z
        .union([z.string(), z.boolean()])
        .transform((val) => val === true || val === 'true')
        .default(false)
});
export type SignInFormValues = z.input<typeof SignInRequestSchema>;

export const SignInResponseSchema = z.object({
    message: z.string(),
    authorizedUser: z.object({
        id: z.string(),
        username: z.string(),
        role: z.enum(EnumUserRole),
        avatar: z.string()
    }),
    accessToken: z.string(),
    sessionId: z.string()
});
export type SignInResponseDto = z.infer<typeof SignInResponseSchema>;
// ================ [SIGN IN] ================ \\

// ================ [REFRESH TOKEN] ================ \\
export const RefreshTokenResponseSchema = z.object({
    message: z.string(),
    authorizedUser: z.object({
        id: z.string(),
        username: z.string(),
        role: z.enum(EnumUserRole),
        avatar: z.string()
    }),
    accessToken: z.string(),
    sessionId: z.string()
});
export type RefreshTokenResponseDto = z.infer<typeof RefreshTokenResponseSchema>;
// ================ [REFRESH TOKEN] ================ \\


export const LogoutResponseSchema = z.object({
    message: z.string()
});
export type LogoutResponseDto = z.infer<typeof LogoutResponseSchema>;


export const LogoutAllResponseSchema = z.object({
    message: z.string()
});
export type LogoutAllResponseDto = z.infer<typeof LogoutAllResponseSchema>;