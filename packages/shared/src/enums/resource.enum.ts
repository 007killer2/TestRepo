export const EnumResourceRole = {
    OWNER: 'owner',
    COAUTHOR: 'coauthor',
    CONTRIBUTOR: 'contributor'
} as const;
export type EnumResourceRole = typeof EnumResourceRole[keyof typeof EnumResourceRole];


export const EnumResourceType = {
    MOD: 'mod',
    PLUGIN: 'plugin',
    MAP: 'map',
    ASSET: 'asset',
    SCRIPT: 'script',
    SHADER: 'shader',
    CONFIG: 'config',
    MODPACK: 'modpack',
    ADDON: 'addon',
    DATAPACK: 'datapack',
    RESOURCEPACK: 'resourcepack',
} as const;
export type EnumResourceType = typeof EnumResourceType[keyof typeof EnumResourceType];


export const EnumModLoader = {
    FORGE: "Forge",
    FABRIC: 'Fabric',
    LITE_LOADER: 'Lite Loader',
    NEO_FORGE: 'Neo Forge',
    QUILT: 'Quilt',
    RIFT: 'Rift',
    FLINT_LOADER: 'Flint Loader',
    RISUGAMI_MOD_LOADER: 'Risugami ModLoader'
} as const;
export type EnumModLoader = typeof EnumModLoader[keyof typeof EnumModLoader];


export const EnumServerCore = {
    CRAFTBUKKIT: 'CraftBukkit',
    SPIGOT: 'Spigot',
    PAPER: 'Paper',
    PURPUR: 'Purpur',
    CAULDRON: 'Cauldron',
    KCAULDRON: 'KCauldron',
    THERMOS: 'Thermos',
    ULTRAMINE: 'Ultramine',
    ULTRAMINE_LFT: 'Ultramine LFT Edition',
    CRUCIBLE: 'Crucible',
    CAT_SERVER: 'Cat Server',
    TABLETOTH: 'Tabletoth',
    MOHIST: 'Mohist',
    MAGMA: 'Magma',
    ARCLIGHT: 'Arclight',
    SPONGEFORGE: 'SpongeForge'
} as const;
export type EnumServerCore = typeof EnumServerCore[keyof typeof EnumServerCore];


export const EnumRelationType = {
    REQUIRED: 'REQUIRED',
    OPTIONAL: 'OPTIONAL',
    INCOMPATIBLE: 'INCOMPATIBLE',
    EMBEDDED: 'EMBEDDED',
    REPLACES: 'REPLACES',
} as const;
export type EnumRelationType = typeof EnumRelationType[keyof typeof EnumRelationType];


export const EnumSourceType = {
    INTERNAL: 'INTERNAL',
    EXTERNAL: 'EXTERNAL',
    RAW: 'RAW'
} as const;
export type EnumSourceType = typeof EnumSourceType[keyof typeof EnumSourceType];