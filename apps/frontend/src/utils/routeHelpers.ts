// ─────────────────────────────────────────────────────────────────────────────
// routeFactory.ts
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Общая часть всех маршрутов — используется там, где конкретный тип
 * параметров не важен (relTo, useTypedNavigate internals).
 *
 * Намеренно не содержит build() — его сигнатура контравариантна по T,
 * что делает DynamicRoute<{userId}> несовместимым с DynamicRoute<Record<string,string>>.
 */
export type AnyRoute = {
    readonly path: string
    readonly kind: 'static' | 'dynamic'
    readonly relTo: (parent: AnyRoute) => string
}

export type StaticRoute = AnyRoute & {
    readonly kind: 'static'
    readonly _params: never
    readonly build: () => string
}

export type DynamicRoute<T extends Record<string, string>> = AnyRoute & {
    readonly kind: 'dynamic'
    readonly _params: T
    readonly build: (params: T) => string
}

/** Извлекает тип параметров из маршрута. StaticRoute → never */
export type InferRouteParams<R> =
    R extends DynamicRoute<infer T> ? T : never

// ─── relTo ────────────────────────────────────────────────────────────────────

/**
 * Вычисляет относительный путь child'а относительно parent'а.
 * Просто обрезает префикс parent.path и убирает ведущий слэш.
 *
 * relTo('/profile/:userId/security', '/profile/:userId') → 'security'
 * relTo('users/edit/:userId',        'users')            → 'edit/:userId'
 */
function computeRelTo(childPath: string, parent: AnyRoute): string {
    const prefix = parent.path.replace(/\/$/, '')
    const child  = childPath.replace(/\/$/, '')

    if (child.startsWith(prefix)) {
        return child.slice(prefix.length).replace(/^\//, '') || '.'
    }

    // Пути не вложены — возвращаем как есть (защита от ошибок разработчика)
    if (process.env.NODE_ENV !== 'production') {
        console.warn(
            `[router] relTo: "${child}" не начинается с "${prefix}". ` +
            `Возможно, передан неверный parent.`
        )
    }
    return child
}

// ─── Фабрики ──────────────────────────────────────────────────────────────────

export function createStaticRoute(path: string): StaticRoute {
    return {
        kind: 'static',
        path,
        _params: undefined as never,
        build: () => path,
        relTo: (parent) => computeRelTo(path, parent),
    }
}

export function createRoute<
    T extends Record<string, string> = Record<string, string>
>(path: string): DynamicRoute<T> {
    return {
        kind: 'dynamic',
        path,
        _params: undefined as unknown as T,
        build: (params: T) => {
            let result = path
            for (const [key, value] of Object.entries(params)) {
                result = result.replace(`:${key}`, encodeURIComponent(value))
            }
            return result
        },
        relTo: (parent) => computeRelTo(path, parent),
    }
}

