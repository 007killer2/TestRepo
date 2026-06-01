import {useAppSelector} from "@frontend/utils/customHooks";

export function useProfilePermissions(profileUserId: string) {
    const { currentUser } = useAppSelector((state) => state.authReducer);

    const isOwner = currentUser?.id === profileUserId
    const isAdmin = currentUser?.role === 'admin'

    return {
        isOwner,
        isAdmin,
        canEdit:          isOwner || isAdmin,
        canViewPrivate:   isOwner || isAdmin,
        canManageContent: isOwner || isAdmin,
        canBan:           isAdmin,
    }
}