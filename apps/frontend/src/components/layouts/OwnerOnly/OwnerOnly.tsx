
import {ReactNode} from "react";
import {useProfilePermissions} from "@frontend/context";


export const OwnerOnly = ({ children }: { children: ReactNode }) => {
    const { canEdit } = useProfilePermissions()
    return canEdit ? <>{children}</> : null
}