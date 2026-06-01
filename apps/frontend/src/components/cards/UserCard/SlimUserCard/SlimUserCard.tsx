import styles from "./SlimUserCard.module.scss";
import {EnumResourceRole, SlimUserDto} from "@repo/shared";
import {ModalContextType} from "@frontend/context";
import {AvatarCircle} from "@frontend/components/ui";
import {Badge} from "@frontend/components/badges";
import {getFormattedData} from "@frontend/utils/utils";
import {isBadgeVariant} from "@frontend/components/badges/Badge/badge.config";

type SlimUserCardProps = {
    userData: {
        role: EnumResourceRole,
        user: SlimUserDto
    };
    openModal: ModalContextType['openModal'];
}

export const SlimUserCard = ({userData, openModal}: SlimUserCardProps) => {
    const {user, role} = userData;
    const handleClick = () => {
        openModal("viewUser", {userId: user.id});
    }

    return (
        <article className={styles.slimUserCard} onClick={handleClick}>
            <div className={styles.slimUserCard__desc}>
                <AvatarCircle avatarSize={"50"} avatar={user.avatar}/>
                <div>
                    <p>{user.username}</p>
                    {/*<RoleBadge role={userData.role}/>*/}
                    <Badge label={user.role} variant={isBadgeVariant(user.role) ? user.role : "other"} />
                </div>
            </div>
            <div>
                <p>{getFormattedData(user.updatedAt)}</p>
                <Badge label={role} variant={isBadgeVariant(role) ? role : "other"}/>
            </div>
        </article>
    );
};