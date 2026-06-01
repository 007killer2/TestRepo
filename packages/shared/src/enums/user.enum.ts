export const EnumUserLinks = {
    GITHUB: 'github',
    WEBSITE: 'website',
    LINKEDIN: 'linkedin',
    DISCORD: 'discord',
    CURSEFORGE: 'curseforge',
    MODRINTH: 'modrinth',
    YOUTUBE: 'youtube',
    TELEGRAM: 'telegram',
    X: 'x',
    VK: 'vk',
    OTHER: "other"
} as const;
export type EnumUserLinks = typeof EnumUserLinks[keyof typeof EnumUserLinks];

// export enum EnumUserRole {
//     USER = 'user',
//     AUTHOR = 'author',
//     ADMIN = 'admin'
// }

export const EnumUserRole = {
    USER: 'user',
    AUTHOR: 'author',
    ADMIN: 'admin'
} as const;

export type EnumUserRole = typeof EnumUserRole[keyof typeof EnumUserRole];