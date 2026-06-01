import {useSearchParams} from "react-router-dom";
import {EnumModLoader, EnumEntityStatus, EnumResourceType, EnumServerCore} from "@repo/shared";

type FilterKey =
    | 'type'
    | 'resourceStatus'
    | 'modLoader'
    | 'serverCore'
    | 'search'
    | 'page'
    | 'limit'
    | 'javaVersion'

// type Filters = {
//     type: EnumResourceType
//     resourceStatus: EnumResourceStatus | null
//     modLoader: EnumModLoader | null
//     serverCore: EnumServerCore | null
//     search: string
//     page: number
//     limit: number
//     javaVersion: number
// }

// export function useResourceFilters() {
//     const [searchParams, setSearchParams] = useSearchParams();
//
//     const filters = {
//         type: searchParams.get("type") as EnumResourceType ?? "mod",
//         resourceStatus: searchParams.get("resourceStatus") as EnumResourceStatus | null,
//         modLoader: searchParams.get("modLoader") as EnumModLoader | null,
//         serverCore: searchParams.get("serverCore") as EnumServerCore | null,
//         javaVersion: parseInt(searchParams.get("javaVersion") || '-1', 10),
//         search: searchParams.get("search") ?? '',
//         page: parseInt(searchParams.get('page') || '1', 10),
//         limit: parseInt(searchParams.get('limit') || '20', 10),
//     }
//
//
//
//     const FILTER_META: Record<string, { types: EnumResourceType[] }> = {
//         modLoader: { types: ['mod'] },
//         serverCore: { types: ['plugin'] },
//     }
//
//     const setFilter = (key: FilterKey, value: string | null) => {
//         setSearchParams(prev => {
//             const next = new URLSearchParams(prev)
//             const current = prev.get(key)
//
//             if ((current ?? '') === (value ?? '')) {
//                 return prev
//             }
//
//             if (!value) next.delete(key)
//             else next.set(key, value)
//
//             // 🔑 очистка несовместимых фильтров
//             if (key === 'type' && value) {
//                 const typeValue = value as EnumResourceType
//
//                 Object.entries(FILTER_META).forEach(([filterKey, meta]) => {
//                     if (!meta.types.includes(typeValue)) {
//                         next.delete(filterKey)
//                     }
//                 })
//             }
//
//             if (key !== 'page') next.set('page', '1')
//
//             return next
//         })
//     }
//
//     const serializeFilterValue = (value: unknown): string => {
//         return String(value)
//     }
//
//     const setFilters = (updates: Partial<Record<FilterKey, string | number | null>>) => {
//         setSearchParams(prev => {
//             const next = new URLSearchParams(prev)
//
//             Object.entries(updates).forEach(([key, value]) => {
//                 if (value === null || value === '') {
//                     next.delete(key)
//                 } else {
//                     next.set(key, String(value))
//                 }
//             })
//
//             return next
//         })
//     }
//
//     // const resetFilters = () => setSearchParams({})
//     const resetFilters = () => setSearchParams(new URLSearchParams())
//
//     return { filters, setFilter, resetFilters, setFilters }
// }

export type Filters = {
    type: EnumResourceType
    resourceStatus: EnumEntityStatus | null
    modLoader: EnumModLoader | null
    serverCore: EnumServerCore | null
    search: string
    page: number
    limit: number
    javaVersion: number | null
    orderBy: string | null
}

const FILTER_META: Record<string, { types: EnumResourceType[] }> = {
    modLoader: { types: ['mod'] },
    serverCore: { types: ['plugin'] },
}

export const parseFilters = (params: URLSearchParams): Filters => {
    return {
        type: (params.get('type') ?? 'mod') as EnumResourceType,

        resourceStatus: params.get('resourceStatus') as EnumEntityStatus | null,
        modLoader: params.get('modLoader') as EnumModLoader | null,
        serverCore: params.get('serverCore') as EnumServerCore | null,

        search: params.get('search') ?? '',

        page: parseInt(params.get('page') || '1', 10),
        limit: parseInt(params.get('limit') || '20', 10),

        javaVersion: params.get('javaVersion')
            ? Number(params.get('javaVersion'))
            : null,

        orderBy: params.get('orderBy') ?? 'default'
    }
}

export const serializeFilters = (
    prev: URLSearchParams,
    updates: Partial<Filters>
) => {
    const next = new URLSearchParams(prev)

    Object.entries(updates).forEach(([key, value]) => {
        if (value === null || value === '') {
            next.delete(key)
        } else {
            next.set(key, String(value))
        }
    })

    return next
}

const applyTypeDependencies = (
    params: URLSearchParams,
    type: EnumResourceType
) => {
    Object.entries(FILTER_META).forEach(([key, meta]) => {
        if (!meta.types.includes(type)) {
            params.delete(key)
        }
    })
}

export function useResourceFilters() {
    const [searchParams, setSearchParams] = useSearchParams()

    const filters = parseFilters(searchParams)

    const setFilters = (updates: Partial<Filters>) => {
        console.log("setFilters");
        setSearchParams(prev => {
            let next = serializeFilters(prev, updates)
            console.log("setFilters2");
            // обработка type-зависимостей
            if (updates.type) {
                applyTypeDependencies(next, updates.type)
            }

            // reset page
            if (!('page' in updates)) {
                next.set('page', '1')
            }

            return next
        })
    }

    const setFilter = <K extends keyof Filters>(
        key: K,
        value: Filters[K]
    ) => {
        console.log("setFilter", key, value);
        setFilters({ [key]: value } as Partial<Filters>)
    }

    const resetFilters = () => {
        setSearchParams(new URLSearchParams())
    }

    return { filters, setFilter, setFilters, resetFilters }
}