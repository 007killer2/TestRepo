
export const EnumDescriptionType = {
    TEXT: 'text',
    IMAGE: 'image',
    HEADER: 'header',
    YOUTUBE: 'youtube',
    LIST: 'list',
    CHECKLIST: "checklist",
    TABLE: 'table',
    CODE: 'code',
    QUOTE: 'quote',
    HTML: 'html',
} as const;

export type EnumDescriptionType =
    typeof EnumDescriptionType[keyof typeof EnumDescriptionType];