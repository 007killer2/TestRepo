import styles from "./ModCellBlock.module.scss";
import adtLogo from "@frontend/assets/adt_logo.png";
import {useNavigate} from "react-router-dom";
import {ResourceDto} from "@repo/shared";
import {useModal} from "@frontend/context";
import {ROUTES} from "@frontend/routes/routes";
import {CustomButton} from "@frontend/components/inputs";
import {AvatarCircle} from "@frontend/components/ui";
import {ProductPrice} from "@frontend/components/resource";
import {getFormattedData} from "@frontend/utils/utils";
import {MoreIcon} from "@frontend/components/icons";
import {useTypedNavigate} from "@frontend/hooks/useTypedNavigate";
import {useAppSelector} from "@frontend/utils/customHooks";
import {Badge} from "@frontend/components/badges";



type ModCellBlockProps = {
    mod: ResourceDto;
}

export const ModCellBlock = ({mod}: ModCellBlockProps) => {

    const {openModal, closeModal} = useModal();
    const navigate = useTypedNavigate();
    const {userData} = useAppSelector((state) => state.authReducer);


    const handleClick = () => {
        console.log("mod: ", mod);
        closeModal(1);
        openModal("viewMod", {modId: mod.id});
    }

    const handleEditClick = () => {
        closeModal(1);
        // navigate(
        //     `${ROUTES.ADMIN.ROOT}/${ROUTES.ADMIN.MODS.EDIT.replace(':modId', mod.id)}`
        // );
        navigate(ROUTES.PROFILE.RESOURCES.EDIT, {resourceId: mod.id, userId: userData.id});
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
                </div>
            )
        });
    }


    return (
        <tr>
            <td>
                <div className={styles.cell_main}>
                    {/*<AvatarCircle avatar={adtLogo} avatarSize={"45"}/>*/}
                    <AvatarCircle avatar={mod?.images[0] ?? adtLogo} avatarSize={"45"}/>
                    <div>
                        <div>
                            <strong>
                                {mod.name}
                            </strong>
                        </div>
                        <div>
                            <span>{mod.slug}</span>
                        </div>
                    </div>
                </div>
            </td>
            <td>
                <Badge label={mod.type} variant={mod.type} />
            </td>
            <td>
                <Badge label={mod.resourceStatus} variant={mod.resourceStatus} />
            </td>
            <td>
                <Badge label={mod.devStatus} variant={mod.devStatus} />
            </td>
            <td>
                <ProductPrice price={mod.price}/>
            </td>
            <td>{mod.contents.length}</td>
            <td>{getFormattedData(mod.updatedAt)}</td>
            <td>
                <div className={styles.table_actions}>
                    <CustomButton className={styles.btn} onClick={handleOpenMore}>
                        <MoreIcon />
                    </CustomButton>
                </div>
            </td>
        </tr>
    );
};