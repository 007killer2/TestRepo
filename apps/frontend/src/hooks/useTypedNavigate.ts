import { useNavigate, NavigateOptions } from "react-router-dom"
import { AnyRoute, InferRouteParams, DynamicRoute, StaticRoute } from "@frontend/utils/routeHelpers"

/**
 * Типизированная замена useNavigate().
 * Принимает объект маршрута — TypeScript сам определит нужны ли параметры.
 *
 * @example
 * const navigate = useTypedNavigate()
 *
 * navigate(ROUTES.HOME)
 * navigate(ROUTES.PROFILE.ROOT, { userId: "42" })
 * navigate(ROUTES.RESOURCES.CONTENT, { resourceId: "r1", contentId: "c2" })
 *
 * // С опциями react-router-dom:
 * navigate(ROUTES.HOME, undefined, { replace: true })
 * navigate(ROUTES.PROFILE.ROOT, { userId: "42" }, { state: { from: "list" } })
 *
 */
export function useTypedNavigate() {
    const navigateFn = useNavigate()

    function navigate(delta: number): void
    function navigate(route: StaticRoute, options?: NavigateOptions): void
    function navigate<R extends DynamicRoute<any>>(
        route: R,
        params: InferRouteParams<R>,
        options?: NavigateOptions
    ): void
    function navigate(
        routeOrDelta: StaticRoute | DynamicRoute<Record<string, string>> | number,
        paramsOrOptions?: Record<string, string> | NavigateOptions,
        options?: NavigateOptions
    ): void {
        if (typeof routeOrDelta === 'number') {
            navigateFn(routeOrDelta)
            return
        }

        // kind — реальное поле в рантайме, в отличие от _params
        const path = routeOrDelta.kind === 'dynamic'
            ? (routeOrDelta as DynamicRoute<Record<string, string>>).build(paramsOrOptions as Record<string, string>)
            : (routeOrDelta as StaticRoute).build()
        const opts = routeOrDelta.kind === 'dynamic'
            ? options
            : paramsOrOptions as NavigateOptions | undefined

        navigateFn(path, opts)
    }

    return navigate
}
