import styles from "./FullContentCard.module.scss";
import React from "react";
import {useNavigate} from "react-router-dom";
import {ContentDto} from "@repo/shared";
import {useModal} from "@frontend/context";
import {ROUTES} from "@frontend/routes/routes";
import {CustomButton} from "@frontend/components/inputs";
import {CardImage} from "@frontend/components/resource";
import {Badge} from "@frontend/components/badges";
import {getFormattedData} from "@frontend/utils/utils";
import {DeleteIcon, EyeIcon, LinkOutIcon} from "@frontend/components/icons";
import {useTypedNavigate} from "@frontend/hooks/useTypedNavigate";


type ContentCardProps = {
    content: ContentDto;
    insideModal?: boolean;
}


export const FullContentCard = React.memo(({content, insideModal = false}: ContentCardProps) => {
    const { openModal, closeModal } = useModal();
    const navigate = useTypedNavigate();


    // const [deleteContent] = useDeleteContentMutation();


    const handleDeleteContent = async() => {
        openModal("deleteContent", {
            contentInfo: {
                id: content.id,
                title: content.title,
                modId: ""//content.r,
            }
        })
    }

    const handleViewClick = () => {
        openModal(
            // <ViewContentModal contentId={content.id} onClose={closeModal} />
            "viewContent", {contentId: content.id}
        )
    }

    const handleEditClick = () => {
        // navigate(
        //     `${ROUTES.ADMIN.ROOT}/${ROUTES.ADMIN.CONTENTS.EDIT.replace(':contentId', content.id)}`
        // );
        navigate(ROUTES.ADMIN.CONTENTS.EDIT, {contentId: content.id});
    }

    const handleDeleteClick = () => {
        openModal(
            "otherModal",
            {
                title: "Delete Content",
                content: (
                    <div>
                        <h3>Вы точно хотите удалить контент?</h3>
                        <div>
                            <CustomButton onClick={handleDeleteContent} title={"Yes"}
                                          className={styles.userCardEditBtn}/>
                            <CustomButton onClick={(event) => {
                                event.stopPropagation();
                                closeModal();

                            }} title={"No"} className={styles.userCardDeleteBtn}/>
                        </div>
                    </div>
                )
            }
        )
    }

    return (
        <article className={styles.fullContentCard}>
            {/*<AvatarCircle avatarSize={"medium"} avatar={content.images[0]}/>*/}
            <CardImage src={content.images[0]} />
            <p className={styles.contentCardTitle}>{content.title}</p>
            {/*<p className={styles.contentCardModParent}>{content.modName}</p>*/}
            {/*<p>{content.contentType}</p>*/}
            <Badge label={content.contentType} variant={content.contentType}/>
            <p>Created at: {getFormattedData(content?.createdAt)}</p>
            <p>Updated at: {getFormattedData(content?.updatedAt)}</p>
            <div className={styles.contentCardControl}>
                <CustomButton onClick={(event) => {
                    event.stopPropagation();
                    handleViewClick();
                }} buttonType={"secondary"} >
                    <span>View</span>
                    <EyeIcon />
                </CustomButton>

                {!insideModal && (
                    <CustomButton onClick={(event) => {
                        event.stopPropagation();
                        handleEditClick();
                    }}>
                        <span>Edit</span>
                        <LinkOutIcon />
                    </CustomButton>
                )}

                {!insideModal && (
                    <CustomButton onClick={(event) => {
                        event.stopPropagation();
                        handleDeleteClick();
                    }} buttonType={"danger"}>
                        <span>Delete</span>
                        <DeleteIcon width={"16"} height={"16"} />
                    </CustomButton>
                )}
            </div>
        </article>
    );
}, (prevProps, nextProps) => {
    return prevProps.content.id === nextProps.content.id &&
        prevProps.content.updatedAt === nextProps.content.updatedAt;
});