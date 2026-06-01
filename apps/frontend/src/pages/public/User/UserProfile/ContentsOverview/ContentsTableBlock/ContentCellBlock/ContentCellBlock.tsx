import styles from "./ContentCellBlock.module.scss";
import {ContentDto} from "@repo/shared";
import {AvatarCircle} from "@frontend/components/ui/AvatarCircle/AvatarCircle";

import {ProductPrice} from "@frontend/components/resource/ProductPrice/ProductPrice";
import {getFormattedData} from "@frontend/utils/utils";
import {CustomButton} from "@frontend/components/inputs/CustomButton/CustomButton";
import {Badge} from "@frontend/components/badges";
import {MoreIcon} from "@frontend/components/icons";
import {ROUTES} from "@frontend/routes/routes";
import {useModal} from "@frontend/context";
import {useTypedNavigate} from "@frontend/hooks/useTypedNavigate";
import {useAppSelector} from "@frontend/utils/customHooks";


type ContentRowBlockProps = {
    content: ContentDto;
}

export const ContentCellBlock = ({content}: ContentRowBlockProps) => {
    const {openModal, closeModal} = useModal();
    const navigate = useTypedNavigate();
    const {userData} = useAppSelector((state) => state.authReducer);

    const handleClick = () => {
        console.log("content: ", content);
        closeModal(1);
        openModal("viewContent", {contentId: content.id});
    }

    const handleEditClick = () => {
        closeModal(1);
        // navigate(
        //     `${ROUTES.ADMIN.ROOT}/${ROUTES.ADMIN.MODS.EDIT.replace(':modId', mod.id)}`
        // );
        navigate(ROUTES.PROFILE.CONTENTS.EDIT, {contentId: content.id, userId: userData.id});
    }


    const handleOpenMore = () => {
        openModal("otherModal", {
            title: "Other",
            size: "sm",
            content: (
                <div className={styles.otherModal}>
                    <CustomButton onClick={handleEditClick} className={styles.btn}>Edit</CustomButton>
                    <CustomButton onClick={handleClick} className={styles.btn}>View</CustomButton>
                    <CustomButton disabled className={styles.btn}>Stats</CustomButton>
                    <CustomButton buttonType={"danger"} onClick={handleEditClick} className={styles.btn}>Delete</CustomButton>
                </div>
            )
        });
    }

    return (
        <tr>
            <td>
                <div className={styles.cell_main}>
                    <AvatarCircle avatar={content.images[0]} avatarSize={"45"}/>
                    <div>
                        <div>
                            <strong>
                                {content.title}
                            </strong>
                        </div>
                    </div>
                </div>
            </td>
            <td>
                <Badge label={content.contentType} variant={content.contentType} />
            </td>
            <td>
                {content.price ? (
                    <ProductPrice price={content.price}/>
                ) : (
                    <span>Free</span>
                )}
            </td>
            <td>
                {content.id}
            </td>
            <td>{getFormattedData(content.updatedAt)}</td>
            <td>
                <div className={styles.table_actions}>
                    <CustomButton className={styles.btn} onClick={handleOpenMore}>
                        <MoreIcon/>
                    </CustomButton>
                </div>
            </td>
        </tr>
    );
};