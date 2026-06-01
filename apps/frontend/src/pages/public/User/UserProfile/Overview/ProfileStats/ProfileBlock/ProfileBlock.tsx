import styles from "./ProfileBlock.module.scss";
import {FullUserDto} from "@repo/shared";
import {CustomButton} from "@frontend/components/inputs/CustomButton/CustomButton";
import {AvatarCircle} from "@frontend/components/ui/AvatarCircle/AvatarCircle";
import {getFormattedData} from "@frontend/utils/utils";
import {ThemeSwitcher} from "@frontend/components/controls/ThemeSwitcher/ThemeSwitcher";
import {CurrencySwitcher} from "@frontend/components/controls/CurrencySwitcher/CurrencySwitcher";
import {PaletteSwitcher} from "@frontend/components/controls";

type ProfileBlockProps = {
    isMyProfile: boolean;
    userData: FullUserDto;
}

export const ProfileBlock = ({isMyProfile, userData}: ProfileBlockProps) => {
    return (
        <div className={styles.card}>
            <div className={styles.card_header}>
                <div className={styles.card_title}>Profile</div>
                {isMyProfile && (
                    <CustomButton disabled className={styles.btn}>Edit</CustomButton>
                )}
            </div>

            <div className={styles.profile_main}>
                <AvatarCircle avatarSize={"80"} avatar={userData.avatar}/>
                <div className={styles.info}>
                    <div id="profileName" className="name">
                        <p>{userData.username}</p>
                    </div>
                    <div id="profileEmail" className="email">
                        <p>{userData.email}</p>
                    </div>
                    <div id="profileBio" className="bio">
                        <p>{userData.bio}</p>
                    </div>

                    <div className={styles.profile_meta}>
                        <div className={styles.meta_item}>
                            <span>Role</span>
                            <strong id="metaRole">{userData.role}</strong>
                        </div>
                        <div className={styles.meta_item}>
                            <span>Joined</span>
                            <strong
                                id="metaCreated">{getFormattedData(userData.createdAt)}</strong>
                        </div>
                        <div className={styles.meta_item}>
                            <span>Last Update</span>
                            <strong
                                id="metaUpdated">{getFormattedData(userData.updatedAt)}</strong>
                        </div>
                        <div className={styles.meta_item}>
                            <span>User ID</span>
                            <strong id="metaId">{userData.id}</strong>
                        </div>

                        {isMyProfile && (
                            <div className={styles.meta_item}>
                                <span>Currency</span>
                                <CurrencySwitcher/>
                            </div>
                        )}

                        {isMyProfile && (
                            <div className={styles.meta_item}>
                                <span>Theme</span>
                                <ThemeSwitcher/>
                            </div>
                        )}

                        {isMyProfile && (
                            <div className={styles.meta_item}>
                                <span>Palette</span>
                                <PaletteSwitcher/>
                            </div>
                        )}



                    </div>
                </div>
            </div>
        </div>
    );
};