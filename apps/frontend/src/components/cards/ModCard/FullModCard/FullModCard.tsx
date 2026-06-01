import styles from "./FullModCard.module.scss";
import React from "react";
import {useNavigate} from "react-router-dom";
import {ModResource} from "@repo/shared";
import {useModal} from "@frontend/context";
import {ROUTES} from "@frontend/routes/routes";
import {CardImage} from "@frontend/components/resource";
import {getFormattedData} from "@frontend/utils/utils";
import {CustomButton} from "@frontend/components/inputs";
import {DeleteIcon, EyeIcon, LinkOutIcon} from "@frontend/components/icons";
import {useTypedNavigate} from "@frontend/hooks/useTypedNavigate";


type ModCardProps = {
    mod: ModResource;
    isHorizontal?: boolean;
    insideModal?: boolean;
}

export const FullModCard = React.memo(({
                                           mod,
                                           // isHorizontal = false,
                                           insideModal = false}: ModCardProps) => {
    const { openModal } = useModal();
    const navigate = useTypedNavigate();
    // const [deleteMod] = useDeleteModMutation();


    // const handleDeleteMod = async() => {
    //     try {
    //         const deletedMod = await deleteMod({modId: mod.id}).unwrap();
    //         console.log(deletedMod.message);
    //         toast.success(deletedMod.message, {
    //             autoClose: 3000
    //         })
    //         closeModal();
    //     } catch (error: any) {
    //         // console.log(error);
    //         const message = extractErrorMessage(error);
    //
    //         toast.error(<CustomErrorToast title={error.status} message={message}/>, {
    //             autoClose: 3000
    //         })
    //     }
    // }

    const handleViewClick = () => {
        openModal("viewMod", {modId: mod.slug})
    };

    const handleDeleteClick = () => {
        openModal("deleteMod", {modInfo: {
            id: mod.id,
            modId: mod.slug,
                modName: mod.name,
                contents: mod.contents.map((content) => {
                    if (typeof content === "string") {
                        return {
                            title: content
                        }
                    }
                    return {
                        title: content.title
                    }
                })
        }})

      //  openModal(<DeleteModModal openModal={openModal} closeModal={closeModal} modInfo={ModService.buildModInfo(mod)} />
        //     <ModalComponent title={"Delete Mod"} onClose={closeModal}>
        //     <div>
        //         <h3>Вы точно хотите удалить мод?</h3>
        //         <div>
        //             <CustomButton onClick={handleDeleteMod} title={"Yes"} className={styles.userCardEditBtn}/>
        //             <CustomButton onClick={(event) => {
        //                 event.stopPropagation();
        //                 closeModal();
        //
        //             }} title={"No"} className={styles.userCardDeleteBtn}/>
        //         </div>
        //     </div>
        // </ModalComponent>
        // )
    }

    // console.log("FullModCard render");

    const handleEditClick = () => {
        // navigate(
        //     `${ROUTES.ADMIN.ROOT}/${ROUTES.ADMIN.MODS.EDIT.replace(':modId', mod.id)}`
        // );
        navigate(ROUTES.ADMIN.MODS.EDIT, {modId: mod.id})
    }

    return (
        // isHorizontal ? (
            // <div onClick={handleOpen} className={`${styles.modCardHorizontal} `}>
            //     <img className={styles.modCardLogo} src={adtLogo} alt="adt logo"/>
            //     <div className={styles.modCardInfo}>
            //         <h4 className={styles.modCardName}>Mod name: {mod.modName}</h4>
            //         <h5 className={styles.modCardId}>ModId: {mod.modId}</h5>
            //         <p className={styles.modCardContents}>ContentsPage count: {mod.contents.length}</p>
            //         <p className={styles.modCardCreated}>Created at: {getTimeAgo(String(mod?.createdAt))}</p>
            //         <DescriptionComponent blocks={mod.desc}/>
            //         {/*<h4 className={styles.modCardPrice}>Price: {mod.price[0].amount}</h4>*/}
            //         <ProductPrice title={"Price"} className={styles.modCardPrice} price={mod.price}/>
            //     </div>
            // </div>
        <article className={styles.modCard}>

            <CardImage src={mod?.images?.[0] ?? ""}/>
            <p className={styles.modCardUsername}>{mod.name}</p>
            <p className={styles.modCardUsername}>{mod.slug}</p>
            <p>Created at: {getFormattedData(mod?.createdAt)}</p>
            <p>Updated at: {getFormattedData(mod?.updatedAt)}</p>
            {mod.contents?.length > 0 && (
                <p>Contents: {mod.contents.length}</p>
            )}
            <div className={styles.modCardControl}>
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
        // )
        //     : (
        //     <div className={styles.modCard}>
        //         <img className={styles.modCardLogo} src={adtLogo} alt="adt logo"/>
        //         <div className={styles.modCardInfo}>
        //             <h4 className={styles.modCardName}>Mod name: {mod.modName}</h4>
        //             <h5 className={styles.modCardId}>ModId: {mod.modId}</h5>
        //             <p className={styles.modCardContents}>Contents count: {mod.contents.length}</p>
        //             <p className={styles.modCardCreated}>Created at: {getTimeAgo(String(mod?.createdAt))}</p>
        //             <DescriptionComponent blocks={mod.desc}/>
        //             {/*<h4 className={styles.modCardPrice}>Price: {mod.price[0].amount}</h4>*/}
        //             <ProductPrice title={"Price"} className={styles.modCardPrice} price={mod.price}/>
        //         </div>
        //     </div>
        // )

    );
});