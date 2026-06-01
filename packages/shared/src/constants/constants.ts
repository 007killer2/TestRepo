
// JWT Constants
export const JWT_CONSTANTS = {
    ACCESS_TOKEN_EXPIRES_IN: '15m',
    REFRESH_TOKEN_EXPIRES_IN: '7d',
    SHORT_REFRESH_TOKEN_EXPIRES_IN: '1d',
    LONG_REFRESH_TOKEN_EXPIRES_IN: '30d'
} as const;

// Session Constants
export const SESSION_CONSTANTS = {
    SHORT_TTL_DAYS: 1,
    MEDIUM_TTL_DAYS: 7,
    LONG_TTL_DAYS: 30
} as const;

// File Upload Constants
export const FILE_UPLOAD_CONSTANTS = {
    MAX_FILE_SIZE: 50 * 1024 * 1024, // 50MB
    MAX_IMAGE_SIZE: 10 * 1024 * 1024, // 10MB
    ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
    ALLOWED_FILE_TYPES: ['application/zip', 'application/x-zip-compressed']
} as const;

// Pagination Constants
export const PAGINATION_CONSTANTS = {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 10,
    MAX_LIMIT: 100
} as const;

// Validation Constants
export const VALIDATION_CONSTANTS = {
    USERNAME_MIN_LENGTH: 3,
    USERNAME_MAX_LENGTH: 30,
    PASSWORD_MIN_LENGTH: 8,
    PASSWORD_MAX_LENGTH: 100,
    BIO_MAX_LENGTH: 500,
    MOD_NAME_MIN_LENGTH: 3,
    MOD_NAME_MAX_LENGTH: 100,
    CONTENT_TITLE_MIN_LENGTH: 3,
    CONTENT_TITLE_MAX_LENGTH: 100
} as const;

// API Routes Constants
export const API_ROUTES = {
    AUTH: {
        BASE: '/api/auth',
        REGISTER: '/api/auth/register',
        LOGIN: '/api/auth/login',
        LOGOUT: '/api/auth/logout',
        REFRESH: '/api/auth/refresh',
        ME: '/api/auth/me'
    },
    USERS: {
        BASE: '/api/users',
        BY_ID: '/api/users/:id',
        BY_USERNAME: '/api/users/user/:username',
        PROFILE: '/api/users/profile'
    },
    MODS: {
        BASE: '/api/mods',
        BY_ID: '/api/mods/:id',
        BY_MOD_ID: '/api/mods/mod/:modId'
    },
    CONTENTS: {
        BASE: '/api/contents',
        BY_ID: '/api/contents/:id',
        BY_MOD: '/api/contents/mod/:modId'
    }
} as const;


export const SUPPORT_VERSIONS = [
    '1.4.7',
    '1.5.2',
    '1.6.4',
    '1.7.10',
    '1.8.9',
    '1.12.2',
    '1.14.4',
    '1.16.5',
    '1.19.2',
    '1.20.1',
] as const;

export const EnumCurrency = {
    EUR: "EUR",
    USD: "USD",
    RUB: "RUB",
    UAH: "UAH"
} as const;

export type EnumCurrency = typeof EnumCurrency[keyof typeof EnumCurrency];


export const USER_ROLE_PRIORITY = {
    user: 1,
    author: 2,
    admin: 3,
}

export const RESOURCE_USER_ROLE_PRIORITY = {
    contributor: 1,
    coauthor: 2,
    owner: 3
}

