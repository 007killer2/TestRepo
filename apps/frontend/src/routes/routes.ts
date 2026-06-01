import {createRoute, createStaticRoute} from "@frontend/utils/routeHelpers";


export const ROUTES = {
    HOME: createStaticRoute('/'),
    SIGNIN: createStaticRoute('/signin'),
    SIGNUP: createStaticRoute('/signup'),
    RESOURCES: {
        ROOT: createStaticRoute('/resources'),
        CATEGORY: createRoute<{resourceId: string}>('/resources/:resourceId'),
        CONTENT: createRoute<{resourceId: string, contentId: string}>('/resources/:resourceId/:contentId'),
    },
    CONTENTS: {
        ROOT: createStaticRoute('/contents'),
        DETAIL: createRoute<{contentId: string}>('/contents/:contentId'),
    },
    SALES: {
        ROOT: createStaticRoute('/sales'),
        DETAIL: createRoute<{productId: string}>('/sales/:productId'),
    },
    CART: createStaticRoute('/cart'),
    DEV: createStaticRoute('/dev'),
    PROFILE: {
        ROOT: createRoute<{userId: string}>('/profile/:userId'),
        OVERVIEW: createRoute<{userId: string}>('/profile/:userId/overview'),
        SECURITY: createRoute<{userId: string}>('/profile/:userId/security'),
        OTHER: createRoute<{userId: string}>('/profile/:userId/other'),

        EDIT: createRoute<{userId: string}>('/profile/:userId/edit'),
        RESOURCES: {
            ROOT: createRoute<{userId: string}>('/profile/:userId/resources'),
            OVERVIEW: createRoute<{userId: string}>('/profile/:userId/resources/overview'),
            MODS: createRoute<{userId: string}>('/profile/:userId/mods'),
            PLUGINS: createRoute<{userId: string}>('/profile/:userId/plugins'),
            SHADERS: createRoute<{userId: string}>('/profile/:userId/shaders'),
            MAPS: createRoute<{userId: string}>('/profile/:userId/maps'),
            CONFIGS: createRoute<{userId: string}>('/profile/:userId/configs'),
            SCRIPTS: createRoute<{userId: string}>('/profile/:userId/scripts'),
            EDIT: createRoute<{userId: string, resourceId: string}>('/profile/:userId/resources/:resourceId/edit'),
        },
        CONTENTS: {
            ROOT: createRoute<{userId: string}>('/profile/:userId/contents'),
            OVERVIEW: createRoute<{userId: string}>('/profile/:userId/contents/overview'),
            EDIT: createRoute<{userId: string, contentId: string}>('/profile/:userId/contents/:contentId/edit'),
        },
    },
    NOT_FOUND: createStaticRoute('/404'),

    ADMIN: {
        ROOT: createStaticRoute('/admin'),
        DASHBOARD: createStaticRoute('/admin/dashboard'),
        USERS: {
            ROOT: createStaticRoute('/admin/users'),
            OVERVIEW: createRoute<{userId: string}>('/admin/users/overview'),
            EDIT: createRoute('/admin/users/edit/:userId')
        },
        RESOURCES: {
            ROOT: createStaticRoute('/admin/resources'),
            OVERVIEW: createStaticRoute('/admin/resources/overview'),
            LIST: createStaticRoute('/admin/resources/list'),
            MODS: createStaticRoute('/admin/mods'),
            CONTENTS: createStaticRoute('/admin/contents'),
            PLUGINS: createStaticRoute('/admin/plugins'),
            SHADERS: createStaticRoute('/admin/shaders'),
            MAPS: createStaticRoute('/admin/maps'),
            CONFIGS: createStaticRoute('/admin/configs'),
            SCRIPTS: createStaticRoute('/admin/scripts'),
            EDIT: createRoute<{resourceId: string}>('/admin/resources/:resourceId/edit'),
        },
        MODS: {
            ROOT: createStaticRoute('/admin/mods'),
            EDIT: createRoute('/admin/mods/:modId')
        },
        CONTENTS: {
            ROOT: createStaticRoute('/admin/contents'),
            OVERVIEW: createStaticRoute('/admin/overview'),
            EDIT: createRoute('/admin/contents/:contentId')
        },
    },
} as const;
