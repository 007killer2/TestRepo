import styles from "./SlimModCard.module.scss";
import React from "react";
import {BaseResourceDto} from "@repo/shared";
import {ModalContextType} from "@frontend/context";
import {AvatarCircle} from "@frontend/components/ui";
import {getFormattedData} from "@frontend/utils/utils";

type SlimModCardProps = {
    modData: BaseResourceDto;
    openModal: ModalContextType["openModal"];
}

export const SlimModCard = React.memo(({modData, openModal}: SlimModCardProps) => {


    const handleClick = () => {
        openModal("viewMod", {modId: modData.slug});
    }

    // console.log("SlimModCard render");

    return (
        // <article onClick={handleClick} className={styles.slimModCard}>
        //     <img src={modData.images[0] ?? adtLogo} alt=""/>
        //     <p>ModName: {modData.modName}</p>
        //     {modData.versions.length > 0 && (
        //         <label className={styles.slimModCard__versions}>
        //             <span>Dependencies: </span>
        //             <ul>
        //                 {modData.versions.length > 0 && (
        //                     modData.versions.map((version) => (
        //                         <VersionBadge key={version} version={version}/>
        //                     ))
        //                 )}
        //             </ul>
        //         </label>
        //     )}
        //     {modData.dependencies.length > 0 && (
        //         <label className={styles.slimModCard__dependencies}>
        //             <span>Dependencies: </span>
        //             <ul>
        //                 {modData.dependencies.length > 0 && (
        //                     modData.dependencies.map((dep) => (
        //                         <DependenciesBadge key={dep.modId} dep={dep}/>
        //                     ))
        //                 )}
        //             </ul>
        //         </label>
        //     )}
        // </article>
        <article className={styles.slimModCard} onClick={handleClick}>
            <div className={styles.slimModCard__desc}>
                <AvatarCircle avatarSize={"50"} avatar={modData.images[0]}/>
                <div>
                    <p>{modData.slug}</p>
                    {/*<VersionBadge version={modData.versions[0]}/>*/}
                </div>
            </div>
            <p>{getFormattedData(modData.updatedAt)}</p>
            {/*<div className={styles.slimModCard__desc}>*/}

            {/*</div>*/}
        </article>
    );
}, (prevProps, nextProps) => {
    return prevProps.modData.id === nextProps.modData.id &&
        prevProps.modData.updatedAt === nextProps.modData.updatedAt;
});