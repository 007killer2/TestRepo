import styles from "./ViewContentModal.module.scss";
import {useGetContentByIdQuery} from "@frontend/api/API";
import {ModalComponent} from "@frontend/components/modals";
import {Badge, DependenciesBadge} from "@frontend/components/badges";
import {getFormattedData} from "@frontend/utils/utils";
import {AvatarCircle, DescriptionComponent, Loader, Pagination} from "@frontend/components/ui";
import {SectionWrapper} from "@frontend/components/wrappers";
import React from "react";
import {isBadgeVariant} from "@frontend/components/badges/Badge/badge.config";
import {SlimContentCard, SlimUserCard} from "@frontend/components/cards";

type ViewContentModalProps = {
    contentId: string;
    onClose: () => void;
}

export const ViewContentModal = ({contentId, onClose}: ViewContentModalProps) => {

    //TODO: Done
    // const { content: contentWithModName, isSuccess } = useContentWithModName(contentId,
    //     getFields(FIELDS.contentBase, ['desc', 'createdAt', 'updatedAt'])//['id', 'title', 'contentType', 'images', 'modId', 'createdAt', 'updatedAt']
    // );
    const {data: contentData, isSuccess, isLoading} = useGetContentByIdQuery({id: contentId})

    console.log("creatorId: ", contentData?.creatorId);
    return (
       <ModalComponent size={"lg"} onClose={onClose} title={"Content info"}>
           {isLoading && <Loader />}
           { isSuccess ? (
               // <div className={styles.viewContentModal}>
               //     <div className={styles.viewContentModal__header}>
               //         <div className={styles.viewContentModal__header_info}>
               //             <h4>{contentData.title}</h4>
               //             <p>ObjectId: {contentData.id}</p>
               //             <p>ModId: {contentData.resourceId?.slug}</p>
               //             <span>
               //                 ContentType:
               //                 <Badge label={contentData.contentType} variant={contentData.contentType}/>
               //             </span>
               //             <p>Create date: {getFormattedData(contentData.createdAt || "")}</p>
               //             <p>Last update: {getFormattedData(contentData.updatedAt || "")}</p>
               //             {/*<SlimUserCard openModal={openModal} userData={contentData?.creatorId.} />*/}
               //             <aside className={styles.slimUserCard}>
               //                 {/*<AvatarCircle avatarSize={"50"} avatar={contentData?.creatorId?.avatar}/>*/}
               //                 {/*<span>{contentData?.creatorId?.username}</span>*/}
               //                 {/*<Badge label={contentData?.creatorId?.role ?? 'user'} variant={contentData?.creatorId?.role ?? 'user'}/>*/}
               //                 <div className={styles.slimUserCard__desc}>
               //                     <AvatarCircle avatarSize={"50"} avatar={contentData?.creatorId?.avatar}/>
               //                     <div>
               //                         <p>{contentData?.creatorId?.username}</p>
               //                         {/*<RoleBadge role={userData.role}/>*/}
               //                         <Badge label={contentData?.creatorId?.role ?? 'user'} variant={contentData?.creatorId?.role ?? 'user'}/>
               //                     </div>
               //                 </div>
               //                 <div>
               //                     <p>{getFormattedData(contentData?.creatorId?.updatedAt ?? '')}</p>
               //                 </div>
               //                 {/*<div>*/}
               //                 {/*    <Badge label={role} variant={isBadgeVariant(role) ? role : "other"}/>*/}
               //                 {/*</div>*/}
               //             </aside>
               //         </div>
               //         {/*<CardImage src={contentWithModName?.images[0]} />*/}
               //         <Pagination images={contentData?.images ?? []}/>
               //     </div>
               //
               //
               //     <SectionWrapper title={"Desc"} legendLevel={2}>
               //         <DescriptionComponent blocks={contentData?.desc ?? []}/>
               //     </SectionWrapper>
               //     {/*<div>*/}
               //
               //     {/*</div>*/}
               // </div>

               <div className={styles.modal}>
                   <div className={styles.contentCard}>

                       <div className={styles.header}>
                           <div className={styles.gallery}>
                               <Pagination images={contentData.images}/>
                           </div>

                           <div className={styles.info}>
                               <h2 className={styles.infoHeader}>{contentData.title}</h2>

                               <div className={styles.meta}>
                                   <span>ID: {contentData.id}</span>
                                   <span>Title: {contentData.title}</span>
                                   <span>Content type: {contentData.contentType}</span>
                                   <span>Status: {contentData.contentStatus}</span>
                                   <span>Dev: {contentData.devStatus}</span>
                               </div>

                               {/*<p className={styles.shortDesc}>{contentData.shortDesc}</p>*/}

                               <div className={styles.dates}>
                                   <span>Created: {getFormattedData(contentData.createdAt)}</span>
                                   <span>Updated: {getFormattedData(contentData.updatedAt)}</span>
                               </div>
                           </div>

                       </div>

                       <div className={styles.section}>
                           <h3>Dependencies</h3>

                           <div className={styles.sectionGrid}>
                               {contentData.relations?.length
                                   ? contentData.relations.map(dep => (
                                       <DependenciesBadge key={dep.resourceId} dep={dep}/>
                                   ))
                                   : <p>No dependencies</p>}
                           </div>
                       </div>

                       {/*<div className={styles.section}>*/}
                       {/*    <h3>Team</h3>*/}

                       {/*    <div className={styles.sectionGrid}>*/}
                       {/*        {contentData.authors?.length*/}
                       {/*            ? contentData.authors.map(a => (*/}
                       {/*                <SlimUserCard userData={a} openModal={openModal}/>*/}
                       {/*            ))*/}
                       {/*            : <p>No contents</p>}*/}
                       {/*    </div>*/}

                       {/*</div>*/}

                       {/*<div className={styles.section}>*/}
                       {/*    <h3>Contents</h3>*/}

                       {/*    <div className={styles.sectionGrid}>*/}
                       {/*        {contentData.contents?.length*/}
                       {/*            ? contentData.contents.map(c => (*/}
                       {/*                <SlimContentCard contentData={c}/>*/}
                       {/*            ))*/}
                       {/*            : <p>No contents</p>}*/}
                       {/*    </div>*/}

                       {/*</div>*/}

                       <div className={styles.section}>
                           {/*<SectionWrapper title={"Description"} legendLevel={2}>*/}
                           {/*    <DescriptionComponent blocks={contentData.desc}/>*/}
                           {/*</SectionWrapper>*/}
                           <h3>Description</h3>
                           <DescriptionComponent blocks={contentData.desc}/>

                       </div>

                   </div>
               </div>
           ) : (
               <div>
                   <Loader/>
               </div>
           )}
       </ModalComponent>
    );
};