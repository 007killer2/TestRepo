import styles from "./ViewUserModal.module.scss";
import {useGetUserByIdQuery} from "@frontend/api/API";
import {getFormattedData, getSocialIconByType} from "@frontend/utils/utils";
import {ModalComponent} from "@frontend/components/modals";
import {AvatarCircle, Loader} from "@frontend/components/ui";

type ViewUserModalProps = {
    userId: string;
    onClose: () => void;
}

export const ViewUserModal = ({userId, onClose}: ViewUserModalProps) => {
    //TODO: Done
    const {data: userData, isSuccess} = useGetUserByIdQuery({
        id: userId
    });

    return (
       <ModalComponent size={"lg"} onClose={onClose} title={"User info"}>
           {isSuccess ? (
               <div className={styles.viewUserModal}>
                   <div className={styles.viewUserModal__header}>
                       <div className={styles.viewUserModal__header_info}>
                           <h3>Userinfo: {userData.username}</h3>
                           <h4>Userid: {userData.id}</h4>
                           <p>Role: {userData.role}</p>
                           {userData.email && <p>Email: {userData.email}</p>}
                           <p>Registration date: {getFormattedData(userData.createdAt)}</p>
                           <p>Last update: {getFormattedData(userData.updatedAt)}</p>

                       </div>
                       <AvatarCircle avatar={userData.avatar || ""} avatarSize={"big"}/>
                   </div>

                   <div className={styles.viewUserModal__links}>
                       <h4>Links: </h4>
                       <div className={styles.viewUserModal__links_list}>

                           {userData.links && userData.links.length > 0 ? (
                               userData.links.map((link) => {

                                   return <a key={link.type} href={link.url} target="_blank" rel="noreferrer">
                                       {getSocialIconByType(link.type)}
                                   </a>
                               })
                           ) : (
                               <p>No links</p>
                           )}
                       </div>
                   </div>

                   <div className={styles.viewUserModal__mods}>
                       <h4>Resources: </h4>
                       {/*<div className={styles.viewUserModal__mods_list}>*/}

                       {/*    {userData.mods && userData.mods.length > 0 ? (*/}
                       {/*        userData.mods.map((mod) => {*/}
                       {/*            if (typeof mod === "string") {*/}
                       {/*                return <div key={mod}>*/}
                       {/*                    <p>{mod}</p>*/}
                       {/*                </div>*/}
                       {/*            }*/}

                       {/*            return <FullModCard key={mod.id} mod={mod} insideModal={true}/>*/}
                       {/*        })*/}
                       {/*    ) : (*/}
                       {/*        <p>No mods</p>*/}
                       {/*    )}*/}
                       {/*</div>*/}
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