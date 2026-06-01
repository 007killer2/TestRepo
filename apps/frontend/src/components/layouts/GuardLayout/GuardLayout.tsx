// import styles from "./GuardLayout.module.scss";
import type {ReactNode} from "react";
import {Navigate} from "react-router-dom";
import {useProfileOwnership} from "@frontend/utils/customHooks";
import {ROUTES} from "@frontend/routes/routes";


type GuardLayoutProps = {
    children: ReactNode;
}

export const GuardLayout = ({children}: GuardLayoutProps) => {
    const {currentUserId, profileId} = useProfileOwnership();

    if (!currentUserId) return null;

    console.log("currentUserId: ", currentUserId);
    console.log("profileId: ", profileId);

    if (profileId !== currentUserId) {
        // return <Navigate to={generatePath(ROUTES.PROFILE.OVERVIEW, {userId: profileId ?? ""})} replace/>
        return <Navigate to={ROUTES.PROFILE.OVERVIEW.build({userId: profileId ?? ""})} replace />
    }

    return (
        children
    );
};