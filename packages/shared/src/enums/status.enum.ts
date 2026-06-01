export const EnumEntityStatus = {
    DRAFT: 'draft',
    PUBLISHED: 'published',
    ARCHIVED: 'archived',
} as const;

export type EnumEntityStatus = typeof EnumEntityStatus[keyof typeof EnumEntityStatus];


export const EnumDevStatus = {
    WIP: 'wip',
    ALPHA: 'alpha',
    BETA: 'beta',
    RELEASED: 'released',
    DEPRECATED: 'deprecated',
    OBSOLETE: 'obsolete',
} as const;

export type EnumDevStatus = typeof EnumDevStatus[keyof typeof EnumDevStatus];


