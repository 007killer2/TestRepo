import React, {useEffect} from "react";
import {Navigate, Outlet, useNavigate} from "react-router-dom";
import {toast} from "react-toastify";
import {useAppSelector} from "@frontend/utils/customHooks";
import {ROUTES} from "@frontend/routes/routes";
import {useTypedNavigate} from "@frontend/hooks/useTypedNavigate";

type ProtectedRouteProps = {
    redirectTo?: string;
    allowedRoles?: string[]; // например, ['admin']
    allowedUsers?: string[];
};



export const ProtectedRoute = ({redirectTo = ROUTES.SIGNIN.path, allowedRoles, allowedUsers}: ProtectedRouteProps): React.JSX.Element | null => {
    const {userData} = useAppSelector((state) => state.authReducer);
    const navigate = useTypedNavigate();
    useEffect(() => {
        if (!userData) {
            return;
        }

        const hasAccess =
            (!allowedUsers || allowedUsers.includes(userData.username)) ||
            (!allowedRoles || allowedRoles.includes(userData.role));

        if (!hasAccess) {
            toast.error("Доступ закрыт", { autoClose: 3000 });
            navigate(-1);
        }

    }, [userData, allowedUsers, allowedRoles, navigate]);

    if (!userData) return <Navigate to={redirectTo} replace />;

    return <Outlet />;
};