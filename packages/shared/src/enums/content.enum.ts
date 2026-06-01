export const EnumContentType = {
    FEATURE: "feature",
    ITEM: "item",
    BLOCK: "block",
    GUI: "gui",
    OTHER: "other"
} as const;

export type EnumContentType = typeof EnumContentType[keyof typeof EnumContentType]