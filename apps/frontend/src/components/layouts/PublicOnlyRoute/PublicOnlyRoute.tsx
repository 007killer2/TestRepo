// import styles from "./PublicOnlyRoute.module.scss";
import {Navigate, Outlet} from "react-router-dom";
import {ROUTES} from "@frontend/routes/routes";
import {useAppSelector} from "@frontend/utils/customHooks";

type PublicOnlyRouteProps = {
    redirectTo?: string;
}

export const PublicOnlyRoute = ({redirectTo = ROUTES.HOME.path}: PublicOnlyRouteProps) => {
    const { userData } = useAppSelector((state) => state.authReducer);

    if (userData) return <Navigate to={redirectTo} replace />;

    return <Outlet />;
};