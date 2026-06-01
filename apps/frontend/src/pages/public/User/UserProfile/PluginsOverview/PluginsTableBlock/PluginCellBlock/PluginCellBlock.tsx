import styles from "./PluginCellBlock.module.scss";
import {useNavigate} from "react-router-dom";
import adtLogo from "@frontend/assets/adt_logo.png";
import {ResourceDto} from "@repo/shared";
import {useModal} from "@frontend/context";
import {ROUTES} from "@frontend/routes/routes";
import {AvatarCircle} from "@frontend/components/ui";
import {ProductPrice} from "@frontend/components/resource/ProductPrice/ProductPrice";
import {getFormattedData} from "@frontend/utils/utils";
import {CustomButton} from "@frontend/components/inputs";
import {useTypedNavigate} from "@frontend/hooks/useTypedNavigate";
import {Badge} from "@frontend/components/badges";

type PluginCellBlockProps = {
    res: ResourceDto;
}

export const PluginCellBlock = ({res}: PluginCellBlockProps) => {

    const {openModal} = useModal();
    const navigate = useTypedNavigate();

    const handleClick = () => {
        console.log("mod: ", res);
        openModal("viewResource", {resourceId: res.id});
    }

    const handleEditClick = () => {
        // navigate(
        //     `${ROUTES.ADMIN.ROOT}/${ROUTES.ADMIN.MODS.EDIT.replace(':modId', res.id)}`
        // );
        navigate(ROUTES.ADMIN.MODS.EDIT, {modId: res.id});
    }

    return (
        <tr>
            <td>
                <div className={styles.cell_main}>
                    {/*<AvatarCircle avatar={adtLogo} avatarSize={"45"}/>*/}
                    <AvatarCircle avatar={res?.images[0] ?? adtLogo} avatarSize={"45"}/>
                    <div>
                        <div>
                            <strong>
                                {res.name}
                            </strong>
                        </div>
                        <div>
                            <span>{res.slug}</span>
                        </div>
                    </div>
                </div>
            </td>
            <td>
                <Badge label={res.type} variant={res.type} />
            </td>
            <td>
                <Badge label={res.resourceStatus} variant={res.resourceStatus} />
            </td>
            <td>
                <Badge label={res.devStatus} variant={res.devStatus} />
            </td>
            <td>
                <ProductPrice price={res.price}/>
            </td>
            <td>{res.contents.length}</td>
            <td>{getFormattedData(res.updatedAt)}</td>
            <td>
                <div className={styles.table_actions}>
                    <CustomButton onClick={handleEditClick} className={styles.btn}>Edit</CustomButton>
                    <CustomButton onClick={handleClick} className={styles.btn}>View</CustomButton>
                    <CustomButton disabled className={styles.btn}>Stats</CustomButton>
                </div>
            </td>
        </tr>
    );
};