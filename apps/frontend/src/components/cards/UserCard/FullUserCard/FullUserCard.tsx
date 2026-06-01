import styles from "./FullUserCard.module.scss";
import React from "react";
import {useNavigate} from "react-router-dom";
import {UserDto} from "@repo/shared";
import {ROUTES} from "@frontend/routes/routes";
import {Badge} from "@frontend/components/badges";
import {getFormattedData} from "@frontend/utils/utils";
import {useModal} from "@frontend/context";
import {AvatarCircle} from "@frontend/components/ui";
import {CustomButton} from "@frontend/components/inputs";
import {DeleteIcon, EyeIcon, LinkOutIcon} from "@frontend/components/icons";
import {useTypedNavigate} from "@frontend/hooks/useTypedNavigate";


type FullUserCardProps = {
    user: UserDto;
    insideModal?: boolean;
}

export const FullUserCard = React.memo(({user, insideModal = false}: FullUserCardProps) => {
    const {openModal} = useModal();
    // const [deleteMod] = useDeleteAuthorMutation();
    const navigate = useTypedNavigate();


    const handleViewClick = () => {
        openModal(
            "viewUser", {userId: user.id}
        )
    }

    const handleEditClick = () => {
        // console.log("handleEditClick")
        // openModal(
        //     "editUser", {user: user}
        // )
        // navigate(
        //     `${ROUTES.ADMIN.ROOT}/${ROUTES.ADMIN.USERS.EDIT.replace(':userId', user.id)}`
        // );
        navigate(ROUTES.ADMIN.USERS.EDIT, {userId: user.id});
    }

    const handleDeleteClick = () => {
        openModal(
            "deleteUser",
            {
                userInfo: {
                    id: user.id,
                    username: user.username,
                    role: user.role,
                    mods: []

                    // mods: user.mods.map((mod) => {
                    //     if (typeof mod === "string") {
                    //         return {
                    //             modId: mod
                    //         }
                    //     }
                    //     return {
                    //         modId: mod.modId
                    //     }
                    // })
                }
            }
        )
    }

    // const handleDeleteUser = async() => {
    //     try {
    //         const deletedMod = await deleteMod({authorId: user.id, forceDelete: user.mods.length <= 0}).unwrap();
    //         console.log(deletedMod.message);
    //         toast.success(deletedMod.message, {
    //             autoClose: 3000
    //         })
    //         closeModal();
    //     } catch (error) {
    //         console.log(error);
    //     }
    // }

    // console.log("UserCard render");
    return (
        <article className={styles.userCard}>

            <AvatarCircle avatarSize={"big"} avatar={user.avatar}/>
            <p className={styles.userCardUsername}>{user.username}</p>

            <Badge label={user.role} variant={user.role} />
            <p>Created at: {getFormattedData(user?.createdAt)}</p>
            <p>Updated at: {getFormattedData(user?.updatedAt)}</p>
            <p>Resources count: {user.modsCount ?? 0}</p>
            <div className={styles.userCardControl}>
                <CustomButton onClick={(event) => {
                    event.stopPropagation();
                    handleViewClick();
                }} buttonType={"secondary"}>
                    <span>View</span>
                    <EyeIcon/>
                </CustomButton>

                {!insideModal && (
                    <CustomButton onClick={(event) => {
                        event.stopPropagation();
                        handleEditClick();
                    }}>
                        <span>Edit</span>
                        <LinkOutIcon/>
                    </CustomButton>
                )}

                {!insideModal && (
                    <CustomButton onClick={(event) => {
                        event.stopPropagation();
                        handleDeleteClick();
                    }} buttonType={"danger"}>
                        <span>Delete</span>
                        <DeleteIcon width={"16"} height={"16"}/>
                    </CustomButton>
                )}
            </div>
        </article>
    );
});