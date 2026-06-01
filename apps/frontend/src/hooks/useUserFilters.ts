import {useSearchParams} from "react-router-dom";
import {EnumModLoader, EnumEntityStatus, EnumResourceType, EnumServerCore, EnumUserRole} from "@repo/shared";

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
    role: EnumUserRole
    search: string
    page: number
    limit: number
    orderBy: string | null
}


export const parseFilters = (params: URLSearchParams): Filters => {
    return {
        role: (params.get('role') ?? 'all') as EnumUserRole,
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


export function useUserFilters() {
    const [searchParams, setSearchParams] = useSearchParams()

    const filters = parseFilters(searchParams)

    const setFilters = (updates: Partial<Filters>) => {
        console.log("setFilters");
        setSearchParams(prev => {
            let next = serializeFilters(prev, updates)
            console.log("setFilters2");
            // обработка type-зависимостей
            if (updates.role) {
                // applyTypeDependencies(next, updates.role)
                next.set("role", updates.role);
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