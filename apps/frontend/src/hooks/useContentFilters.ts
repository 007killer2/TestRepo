import {useSearchParams} from "react-router-dom";
import {EnumContentType, EnumModLoader, EnumEntityStatus, EnumResourceType, EnumServerCore} from "@repo/shared";

type FilterKey =
    | 'type'
    | 'resourceStatus'
    | 'modLoader'
    | 'serverCore'
    | 'search'
    | 'page'
    | 'limit'
    | 'javaVersion'

export type Filters = {
    type: EnumContentType
    search: string
    page: number
    limit: number
    orderBy: string | null
}


export const parseFilters = (params: URLSearchParams): Filters => {
    return {
        type: (params.get('type') ?? 'all') as EnumContentType,

        search: params.get('search') ?? '',

        page: parseInt(params.get('page') || '1', 10),
        limit: parseInt(params.get('limit') || '20', 10),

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

export function useContentFilters() {
    const [searchParams, setSearchParams] = useSearchParams()

    const filters = parseFilters(searchParams)

    const setFilters = (updates: Partial<Filters>) => {
        setSearchParams(prev => {
            let next = serializeFilters(prev, updates)
            // обработка type-зависимостей
            if (updates.type) {
                next.set("type", updates.type);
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
        setFilters({ [key]: value } as Partial<Filters>)
    }

    const resetFilters = () => {
        setSearchParams(new URLSearchParams())
    }

    return { filters, setFilter, setFilters, resetFilters }
}