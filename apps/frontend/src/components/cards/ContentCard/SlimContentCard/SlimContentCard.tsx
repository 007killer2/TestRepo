import styles from "./SlimContentCard.module.scss";
import React from "react";
import {SlimContentDto} from "@repo/shared";
import {ModalContextType} from "@frontend/context";
import {AvatarCircle} from "@frontend/components/ui";
import {Badge} from "@frontend/components/badges";
import {getFormattedData} from "@frontend/utils/utils";

type SlimContentCardProps = {
    contentData: SlimContentDto
    openModal?: ModalContextType["openModal"];
}

export const SlimContentCard = React.memo(({contentData, openModal = undefined}: SlimContentCardProps) => {

    const handleClick = () => {
        if (!openModal) return;
        openModal("viewContent", {contentId: contentData.id})
    }

    // console.log("SlimContentCard render");

    return (
        <article className={styles.slimContentCard} onClick={handleClick}>
            <div className={styles.slimContentCard__desc}>
                <AvatarCircle avatarSize={"50"} avatar={contentData.images[0]}/>
                <div>
                    <p>{contentData.title}</p>
                    <Badge label={contentData.contentType} variant={contentData.contentType}/>
                </div>
            </div>
            <p>{getFormattedData(contentData.updatedAt)}</p>
            {/*<div className={styles.slimModCard__desc}>*/}

            {/*</div>*/}
        </article>
    );
}, (prevProps, nextProps) => {
    return prevProps.contentData.id === nextProps.contentData.id &&
        prevProps.contentData.updatedAt === nextProps.contentData.updatedAt;
});