import styles from "./ViewModModal.module.scss";
import {useGetAllContentsQuery, useGetResourceByIdQuery} from "@frontend/api/API";
import {ModalComponent} from "@frontend/components/modals";
import {AvatarCircle, DescriptionComponent, Loader, Pagination} from "@frontend/components/ui";
import {getFormattedData} from "@frontend/utils/utils";
import {DependenciesBadge} from "@frontend/components/badges";
import {FullContentCard} from "@frontend/components/cards";
import {SectionWrapper} from "@frontend/components/wrappers";


type ViewModModalProps = {
    modId: string;
    onClose: () => void;
}

export const ViewModModal = ({modId, onClose}: ViewModModalProps) => {

    const {data: resourceData, isSuccess: isResourceSuccess} = useGetResourceByIdQuery({
        id: modId
    });
    
    
    const {data: contentsData, isLoading: isContentsLoading} = useGetAllContentsQuery({
        resourceId: modId
    })



    return (
       <ModalComponent size={"lg"} onClose={onClose} title={"Mod info"}>
           { isResourceSuccess ? (
               <div className={styles.viewModModal}>
                   <div className={styles.viewModModal__header}>
                       {/*<CardImage src={modData.images[0] || ""}/>*/}
                       <Pagination images={resourceData.images} />
                       <div className={styles.viewModModal__header_info}>
                           <h3>Resource info: {resourceData.name}</h3>
                           <h4>ObjectId: {resourceData.id}</h4>
                           <p>Slug: {resourceData.slug}</p>
                           <p>Create date: {getFormattedData(resourceData.createdAt)}</p>
                           <p>Last update: {getFormattedData(resourceData.updatedAt)}</p>

                           <div className={styles.viewModModal__header_info_versions}>
                               <span>Versions: </span>
                               {/*<ul>*/}
                               {/*    {(resourceData.versions && modresourceDataData.versions.length > 0) && (*/}
                               {/*        resourceData.versions.map((version) => (*/}
                               {/*            <li key={version}>*/}
                               {/*                <VersionBadge version={version}/>*/}
                               {/*            </li>*/}
                               {/*        ))*/}
                               {/*    )}*/}
                               {/*</ul>*/}
                           </div>
                       </div>

                   </div>

                   <div className={styles.viewModModal__dependencies}>
                       <h4>Dependencies: </h4>
                       <div className={styles.viewModModal__dependencies_list}>
                           {resourceData.relations && resourceData.relations.length > 0 ? (
                               resourceData.relations.map((dep) => (
                                   <DependenciesBadge key={dep.name} dep={dep} />
                               ))
                           ) : (
                               <p>No dependencies</p>
                           )}
                       </div>
                   </div>

                   <div className={styles.viewModModal__authors}>
                       <h4>Authors: </h4>
                       <div className={styles.viewModModal__authors_list}>

                           {resourceData.authors && resourceData.authors.length > 0 ? (
                               resourceData.authors.map((author) => {
                                   if (typeof author === "string") {
                                       return <div key={author}>
                                           <p>{author}</p>
                                       </div>
                                   }

                                   // return <SlimModCard key={mod.id} modData={mod}/>
                                   // return <FullUserCard key={author.userId} user={author} insideModal={true}/>
                                   return <div>
                                       <AvatarCircle avatarSize={"medium"} avatar={author.user.avatar} />
                                       <p>{author.user.username}</p>
                                       <p>{author.role}</p>
                                   </div>
                               })
                           ) : (
                               <p>No authors</p>
                           )}
                       </div>
                   </div>

                   <div className={styles.viewModModal__contents}>
                       <h4>Contents: </h4>
                       <div className={styles.viewModModal__contents_list}>
                           {isContentsLoading && <Loader />}
                           {contentsData && contentsData.items.length > 0 ? (
                               contentsData.items.map((content) => {
                                   console.log("content: ", content);
                                   if (typeof content === "string") {
                                       return <div key={content}>
                                           <p>{content}</p>
                                       </div>
                                   }
                                   return <FullContentCard key={content.id}
                                                           content={content}
                                                           insideModal
                                   />
                               })
                           ) : (
                               <p>No contents</p>
                           )}
                       </div>
                   </div>

                   <SectionWrapper title={"Desc"} legendLevel={2} >
                       <DescriptionComponent blocks={resourceData.desc} />
                   </SectionWrapper>
               </div>
           ) : (
               <div>
                   <Loader />
               </div>
           )}
       </ModalComponent>
    );
};