import {createContext, ReactNode, useContext} from "react";

import {useAppSelector} from "@frontend/utils/customHooks";

interface ProfilePermissions {
    isOwner:          boolean
    isAdmin:          boolean
    canEdit:          boolean
    canViewPrivate:   boolean
    canManageContent: boolean
    canBan:           boolean
}

const ProfilePermissionsContext = createContext<ProfilePermissions | undefined>(undefined)

export const ProfilePermissionsProvider = ({
                                               profileUserId,
                                               children,
                                           }: {
    profileUserId: string
    children: ReactNode
}) => {
    const {userData} = useAppSelector((state) => state.authReducer);

    const isOwner = userData?.id === profileUserId
    const isAdmin = userData?.role === 'admin'
    console.log("profileUserId: ", profileUserId);
    console.log("userData?.id : ", userData?.id );

    const value: ProfilePermissions = {
        isOwner,
        isAdmin,
        canEdit:          isOwner || isAdmin,
        canViewPrivate:   isOwner || isAdmin,
        canManageContent: isOwner || isAdmin,
        canBan:           isAdmin,
    }

    return (
        <ProfilePermissionsContext.Provider value={value}>
            {children}
        </ProfilePermissionsContext.Provider>
    )
}

export const useProfilePermissions = (): ProfilePermissions => {
    const context = useContext(ProfilePermissionsContext)
    if (!context) {
        throw new Error('useProfilePermissions must be used within ProfilePermissionsProvider')
    }
    return context
}