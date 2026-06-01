import { useParams } from "react-router-dom"
import { DynamicRoute, InferRouteParams } from "@frontend/utils/routeHelpers";

/**
 * Типизированная замена useParams().
 * Принимает объект маршрута — тип параметров выводится автоматически.
 *
 * @example
 * // На маршруте "/profile/:userId"
 * const { userId } = useTypedParams(ROUTES.PROFILE.ROOT)
 * //       ↑ string (не string | undefined)
 *
 * // На маршруте "/resources/:resourceId/:contentId"
 * const { resourceId, contentId } = useTypedParams(ROUTES.RESOURCES.CONTENT)
 *
 * Аргумент _route используется только для вывода типа.
 * В рантайме он игнорируется — useParams() читает из контекста роутера.
 */
export function useTypedParams<R extends DynamicRoute<any>>(
    _route: R
): InferRouteParams<R> {
    return useParams() as InferRouteParams<R>
}
