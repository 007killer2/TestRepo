import styles from './Badge.module.scss'

export const isBadgeVariant = (value: string): value is BadgeVariant =>
    value in VARIANT_STYLES

/**
 * Тип всех возможных вариантов бейджа.
 * Добавить новый enum — добавить его значения сюда и в VARIANT_STYLES.
 */
export type BadgeVariant =
// EnumDevStatus
    | 'wip' | 'alpha' | 'beta' | 'released' | 'deprecated' | 'obsolete'
    // EnumResourceStatus
    | 'draft' | 'published' | 'archived'
    // EnumContentType
    | 'feature' | 'item' | 'block' | 'gui' | 'other'
    // EnumModLoader — все одного цвета (просто технические метки, не статусы)
    | 'Forge' | 'Fabric' | 'Lite Loader' | 'Neo Forge' | 'Quilt'
    | 'Rift' | 'Flint Loader' | 'Risugami ModLoader'
    // EnumServerCore — все одного цвета (аналогично лоадерам)
    | 'CraftBukkit' | 'Spigot' | 'Paper' | 'Purpur' | 'Cauldron'
    | 'KCauldron' | 'Thermos' | 'Ultramine' | 'Ultramine LFT Edition'
    | 'Crucible' | 'Cat Server' | 'Tabletoth' | 'Mohist' | 'Magma'
    | 'Arclight' | 'SpongeForge'
    //SUPPORT_VERSION
    | '1.4.7' | '1.5.2' | '1.6.4' | '1.7.10' | '1.8.9'
    | '1.12.2' | '1.14.4' | '1.16.5' | '1.19.2' | '1.20.1'
    // EnumRelationType
    | 'REQUIRED' | 'OPTIONAL' | 'INCOMPATIBLE' | 'EMBEDDED' | 'REPLACES'
    // EnumSourceType
    | 'INTERNAL' | 'EXTERNAL' | 'RAW'
    // EnumResourceRole
    | 'owner' | 'coauthor' | 'contributor'
    // EnumResourceType — все одного цвета (тип ресурса, не статус)
    | 'mod' | 'plugin' | 'map' | 'asset' | 'script' | 'shader'
    | 'config' | 'modpack' | 'addon' | 'datapack' | 'resourcepack'
    // EnumUserRole
    | 'user' | 'author' | 'admin'
    | 'freePrice' | 'price'


/**
 * Маппинг вариант → CSS-класс.
 *
 * Группировка по цветам:
 *
 * success  (зелёный)  — released, published
 * warning  (янтарный) — wip, alpha, REQUIRED
 * sky      (голубой)  — beta, EXTERNAL, REPLACES, coauthor
 * error    (красный)  — deprecated, INCOMPATIBLE
 * prime    (фиолетов) — owner, admin, EMBEDDED
 * neutral             — draft, archived, obsolete, OPTIONAL, RAW, contributor, user
 * primary  (акцент)   — лоадеры, серверные ядра, типы ресурсов, типы контента,
 *                        INTERNAL, author — просто метки без семантики статуса
 */
export const VARIANT_STYLES: Record<BadgeVariant, string> = {

    // ── EnumDevStatus ──────────────────────────────────────────────────────────
    // Цикл разработки: WIP/alpha — осторожно, beta — тестирование, released — готово
    wip:        styles.warning,
    alpha:      styles.warning,
    beta:       styles.sky,
    released:   styles.success,
    deprecated: styles.error,
    obsolete:   styles.neutral,   // мертво, но не ошибка — просто серый

    // ── EnumResourceStatus ────────────────────────────────────────────────────
    draft:     styles.neutral,
    published: styles.success,
    archived:  styles.neutral,    // не ошибка, просто неактивно

    // ── EnumContentType ───────────────────────────────────────────────────────
    // Всё одного цвета — это классификаторы, у них нет «плохих» и «хороших» значений
    feature: styles.primary,
    item:    styles.primary,
    block:   styles.primary,
    gui:     styles.primary,
    other:   styles.neutral,

    // ── EnumModLoader ─────────────────────────────────────────────────────────
    // Технические метки — один цвет, нет семантики статуса
    'Forge':               styles.primary,
    'Fabric':              styles.primary,
    'Lite Loader':         styles.primary,
    'Neo Forge':           styles.primary,
    'Quilt':               styles.primary,
    'Rift':                styles.primary,
    'Flint Loader':        styles.primary,
    'Risugami ModLoader':  styles.primary,

    // ── EnumServerCore ────────────────────────────────────────────────────────
    // Аналогично лоадерам — технические метки
    'CraftBukkit':          styles.primary,
    'Spigot':               styles.primary,
    'Paper':                styles.primary,
    'Purpur':               styles.primary,
    'Cauldron':             styles.primary,
    'KCauldron':            styles.primary,
    'Thermos':              styles.primary,
    'Ultramine':            styles.primary,
    'Ultramine LFT Edition':styles.primary,
    'Crucible':             styles.primary,
    'Cat Server':           styles.primary,
    'Tabletoth':            styles.primary,
    'Mohist':               styles.primary,
    'Magma':                styles.primary,
    'Arclight':             styles.primary,
    'SpongeForge':          styles.primary,

    // ── SUPPORT_VERSION ──────────────────────────────────────────────────────
    '1.4.7':  styles.neutral,
    '1.5.2':  styles.neutral,
    '1.6.4':  styles.neutral,
    '1.7.10': styles.neutral,
    '1.8.9':  styles.neutral,
    '1.12.2': styles.neutral,
    '1.14.4': styles.neutral,
    '1.16.5': styles.neutral,
    '1.19.2': styles.neutral,
    '1.20.1': styles.neutral,

    // ── EnumRelationType ──────────────────────────────────────────────────────
    REQUIRED:     styles.warning,  // надо иметь — осторожно
    OPTIONAL:     styles.neutral,
    INCOMPATIBLE: styles.error,    // конфликт — опасно
    EMBEDDED:     styles.prime,    // встроено — особый статус
    REPLACES:     styles.sky,      // замена — нейтрально-информативно

    // ── EnumSourceType ────────────────────────────────────────────────────────
    INTERNAL: styles.primary,  // внутренний ресурс — акцент
    EXTERNAL: styles.sky,      // внешний — информативно
    RAW:      styles.neutral,  // сырой — без классификации

    // ── EnumResourceRole ──────────────────────────────────────────────────────
    owner:       styles.prime,   // владелец — особый
    coauthor:    styles.sky,
    contributor: styles.neutral,

    // ── EnumResourceType ──────────────────────────────────────────────────────
    // Типы ресурсов — один цвет, классификаторы без иерархии важности
    mod:          styles.primary,
    plugin:       styles.primary,
    map:          styles.primary,
    asset:        styles.primary,
    script:       styles.primary,
    shader:       styles.primary,
    config:       styles.primary,
    modpack:      styles.primary,
    addon:        styles.primary,
    datapack:     styles.primary,
    resourcepack: styles.primary,

    // ── EnumUserRole ──────────────────────────────────────────────────────────
    user:   styles.neutral,
    author: styles.primary,
    admin:  styles.prime,    // elevated — выделяем фиолетовым

    freePrice: styles.success,
    price: styles.warning,

    // EnumCurrency — не бейдж, используется в форматировании цены
    // EnumUserLinks — не бейдж, используется для иконок ссылок
}