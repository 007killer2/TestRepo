import {NextFunction, Request, RequestHandler, Response} from "express";
import mongoose from 'mongoose';
import * as argon2 from "argon2";
import crypto from 'crypto';
import jwt, {JwtPayload} from 'jsonwebtoken';
import {CustomError} from "@backend/utils/customError";
import {logger} from "@backend/app";
import {
    ACCESS_TOKEN_EXPIRES_IN,
    JWT_SECRET,
    REFRESH_TOKEN_EXPIRES_IN_LONG,
    REFRESH_TOKEN_EXPIRES_IN_SHORT
} from "@backend/config/jwt";
import {
    EnumResourceRole,
    EnumUserRole,
    FullResourceDto,
    RESOURCE_USER_ROLE_PRIORITY,
    ResourceAuthorDto, ResourceDto,
    USER_ROLE_PRIORITY
} from "@repo/shared";
import {IResourceEntity} from "@backend/database/types/resource.interface";

export interface AuthenticatedRequest extends Request {
    user: {
        id: string;
        sessionId: string;
        role: EnumUserRole;
    },
    session: any;
    content?: any;
    resource?: IResourceEntity;
}

// declare global {
//     namespace Express {
//         interface Request {
//             user?: {
//                 id: string;
//                 sessionId: string;
//             };
//             sessionId?: string;
//         }
//     }
// }



export function parseTime (time: string): number {
    const timeValue = parseInt(time);
    if (isNaN(timeValue)) {
        throw new Error('Invalid time value');
    }

    if (time.includes("d")) {
        return timeValue * 24 * 60 * 60 * 1000;
    } else if (time.includes("h")) {
        return timeValue * 60 * 60 * 1000;
    } else if (time.includes("m")) {
        return timeValue * 60 * 1000;
    } else if (time.includes("s")) {
        return timeValue * 1000;
    }

    throw new Error('Invalid time format. Use "d", "h", "m", or "s".');
}


export interface QueryParams {
    author?: string;
    q?: string;
    sortBy?: string;
    order?: 'asc' | 'desc';
    limit?: number;
    offset?: number;
    forceDelete?: string;
    populated?: string;

    contentFromMod?: string;
    modId?: string;
    fields?: string[];
    base?: string;
    rates?: string;
    userBase?: string;
    state?: string;
}

export const catchAsync = <
    P = any,
    ResBody = any,
    ReqBody = any,
    ReqQuery = any,
    ReqType extends Request<P, ResBody, ReqBody, ReqQuery> = Request<P, ResBody, ReqBody, ReqQuery>
>(
    fn: (
        req: ReqType, // Используем наш кастомный тип запроса
        res: Response<ResBody>,
        next: NextFunction
    ) => Promise<void>
): RequestHandler<P, ResBody, ReqBody, ReqQuery> => {
    return (req, res, next) => {
        // Здесь мы используем as any или as ReqType, чтобы TS не ругался
        // на несовместимость базового Request и вашего расширенного
        fn(req as ReqType, res, next).catch(next);
    };
};

export const isValidObjectId = (id: string) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new CustomError(`Invalid ObjectId: ${id}`, 400);
    }
}

export function parseFieldsQuery(
    fieldsQuery: string | string[] | undefined,
    nestedFieldsQuery?: string
): { requestedFields: string[], nestedFields: Record<string, string[]> } {
    // Преобразуем fields в массив
    const requestedFields: string[] = typeof fieldsQuery === 'string'
        ? fieldsQuery.split(',').map(f => f.trim()).filter(Boolean)
        : Array.isArray(fieldsQuery)
            ? fieldsQuery.map(f => f.trim())
            : [];

    // Преобразуем nestedFields в объект
    let nestedFields: Record<string, string[]> = {};
    if (nestedFieldsQuery) {
        try {
            nestedFields = JSON.parse(nestedFieldsQuery);
        } catch (err) {
            console.warn("nestedFields parsing error:", err);
        }
    }

    return { requestedFields, nestedFields };
}

export function getPopulateFields(nestedFields: Record<string, any>): string[] {
    return Object.keys(nestedFields);
}

export const parseBoolean = (str: string | undefined) => {
    return str === "true" ? true : str === "false" ? false : undefined;
};

export function replaceDescFileRefs(desc: any[], uploadedUrls: string[]): any[] {
    if (!desc || !Array.isArray(desc)) return desc;

    return desc.map(block => {
        if (block.type === "image" && block.data?.file?.url) {
            const url: string = block.data.file.url;

            const match = url.match(/^descFiles\[(\d+)\]$/);
            if (match) {
                const index = Number(match[1]);
                const realUrl = uploadedUrls[index];
                if (realUrl) {
                    return {
                        ...block,
                        data: {
                            ...block.data,
                            file: {
                                ...block.data.file,
                                url: realUrl,
                                isNew: false
                            }
                        }
                    };
                }
            }
        }
        return block;
    });
}


export const comparePasswords = async (password: string, hashedPassword: string): Promise<boolean> => {
    await logger.debug(`password: ${password} === hashedPassword: ${hashedPassword}`, 'Utils/comparePasswords');
    if (!hashedPassword || !hashedPassword.startsWith('$argon2')) {
        void logger.error('Stored password hash is invalid', 'Utils/comparePasswords');
        throw new CustomError('Stored password hash is invalid');
    }
    return await argon2.verify(hashedPassword, password);
}

export const isEmail = (str: string): boolean => {
    return str.includes("@");
}


export const hashToken = async (token: string): Promise<string> => {
    const salt = crypto.randomBytes(16);


    return await argon2.hash(token, {
        type: argon2.argon2id,   // тип Argon2id (защита от GPU и side-channel атак)
        memoryCost: 2 ** 16,     // 65536 KiB (~64 MB) памяти для хэширования
        timeCost: 3,             // количество итераций
        parallelism: 1,           // количество потоков (1 поток для Node.js)
        salt: salt,           // длина соли в байтах
    });
};

export const compareToken = async (token: string, hashedToken: string): Promise<boolean> => {
    console.log("Comparing tokens");
    console.log("Token:", token);
    console.log("Hashed token:", hashedToken);
    // bcrypt.compare(token, hashedToken);
    return await argon2.verify(hashedToken, token);
};


// export const generateAccessToken = (payload: object): string => {
//     return jwt.sign(payload, process.env.JWT_SECRET as string, {
//         expiresIn: parseTime(process.env.JWT_ACCESS_EXPIRES_IN as string) / 1000
//     });
// }
//
// export const generateRefreshToken = (payload: object): string => {
//     return jwt.sign(payload, process.env.JWT_SECRET as string, {
//         expiresIn: process.env.JWT_REFRESH_EXPIRES_IN as string ?? "60m"
//     });
// }



export const generateAccessToken = (payload: object): string => {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: ACCESS_TOKEN_EXPIRES_IN / 1000 }); // секунды
};

export const generateRefreshToken = (payload: object, rememberMe: boolean = false): string => {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: (rememberMe ? REFRESH_TOKEN_EXPIRES_IN_LONG : REFRESH_TOKEN_EXPIRES_IN_SHORT) / 1000 }); // секунды
};

export const signO2AuthState = (payload: object): string => {
    return jwt.sign(payload, JWT_SECRET, {expiresIn: ACCESS_TOKEN_EXPIRES_IN / 1000 });
}

export const verifyO2AuthState = (state: string): any => {
    return jwt.verify(state, JWT_SECRET);
}


export const printObject = (obj: any): string => {
    return JSON.stringify(obj, null, 2)
}


export const assignDefined = <T extends object>(
    target: Partial<T>,
    source: T
) => {
    for (const key in source) {
        const value = source[key];
        if (value !== undefined && value !== null) {
            target[key] = value;
        }
    }
}

export const escapeRegex = (str: string) =>
    str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');


export const hasUserRole = (user: JwtPayload, min: EnumUserRole) => {
    return USER_ROLE_PRIORITY[user.role as EnumUserRole] >= USER_ROLE_PRIORITY[min];
}

export const hasResourceRole = (member: ResourceAuthorDto, min: EnumResourceRole) => {
    return RESOURCE_USER_ROLE_PRIORITY[member.role as EnumResourceRole] >= RESOURCE_USER_ROLE_PRIORITY[min];
}

// export const getMember = (resource: ResourceDto, userId: string): ResourceAuthorDto | null => {
//     return resource.authors.find(a => a.user === userId) ?? null
// }

export const getMember = <T extends { authors: Array<{ user: any; role: string }> }>(
    resource: T,
    userId: string
) => {
    return resource.authors.find(a => {
        // Если user — это строка, берем её. Если объект — вытаскиваем id или _id
        const authorId = typeof a.user === 'string'
            ? a.user
            : a.user?.id || a.user?._id?.toString();

        return authorId === userId;
    }) ?? null;
};