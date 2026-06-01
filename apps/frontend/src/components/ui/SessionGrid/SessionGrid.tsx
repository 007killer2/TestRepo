import styles from "./SessionGrid.module.scss";
import {SessionUi} from "@repo/shared";
import {useDeleteSession} from "@frontend/utils/customHooks";
import {getFormattedData} from "@frontend/utils/utils";
import {UserAgentInfoCard} from "@frontend/components/cards";
import {CustomButton} from "@frontend/components/inputs";

type SessionGridProps = {
    sessions: SessionUi[];
}

export const SessionGrid = ({sessions}: SessionGridProps) => {

    // const [deleteUserSessionFn] = useDeleteUserSessionMutation();
    // const {openModal, closeModal} = useModal();
    // const dispatch = useAppDispatch();
    const handleDelete = useDeleteSession();

    // const deleteSession = async (sessionId: string) => {
    //     const result = await deleteUserSessionFn({ sessionId }).unwrap();
    //     toast.success(result.message, { autoClose: 3000 });
    //     handleLogout(dispatch, navigate);
    // };

    // const handleDeleteUserSession = (sessionId: string, isCurrent: boolean) => {
    //     if (!isCurrent) {
    //         deleteSession(sessionId);
    //         return;
    //     }
    //
    //     openModal("otherModal", {
    //         title: "Close current session",
    //         size: "lg",
    //         content: (
    //             <div>
    //                 <p>Вы уверены, что хотите закрыть данную сессию?</p>
    //                 <div>
    //                     <CustomButton
    //                         title="Закрыть сессию"
    //                         onClick={() => deleteSession(sessionId)}
    //                     />
    //                     <CustomButton
    //                         title="Отмена"
    //                         onClick={() => closeModal(-1)}
    //                     />
    //                 </div>
    //             </div>
    //         )
    //     });
    // };

    // const handleDeleteUserSession = async(sessionId: string, isCurrent: boolean) => {
    //     try {
    //         if (isCurrent) {
    //             openModal("otherModal",
    //                 {
    //                     title: "Close current session",
    //                     size: "lg",
    //                     content: (
    //                         <div>
    //                             <p>Вы уверены, что хотите закрыть данную сессию?</p>
    //                             <p>{String(isCurrent)}</p>
    //                             <div>
    //                                 <CustomButton title={'Закрыть сессию'} onClick={}/>
    //                                 <CustomButton title={'Отмена'} onClick={() => closeModal(-1)}/>
    //                             </div>
    //                         </div>
    //                     )
    //                 }
    //             );
    //         } else {
    //             const result = await deleteUserSessionFn({sessionId: sessionId}).unwrap();
    //             toast.success(result.message, {
    //                 autoClose: 3000
    //             });
    //         }
    //     } catch (error: any) {
    //         const message = extractErrorMessage(error);
    //         toast.error(<CustomErrorToast title={'Ошибка выхода из сессий'} message={message}/>, {
    //             autoClose: 3000
    //         });
    //     }
    // }


    return (
        <div className={styles.grid}>
            {sessions.map((session) => {
                const isCurrent = session.isCurrent;
                return (
                    <div
                        key={session.sessionId}
                        className={`${styles.card} ${isCurrent ? styles.current : session.revoked ? styles.revoked : ""}`}
                    >
                        <div className={styles.info}>
                            <p><strong>IP:</strong> {session.ip ?? "Unknown"}</p>
                            <p><strong>Session ID:</strong> {session.sessionId}</p>
                            <p><strong>Revoked:</strong> {String(session.revoked)}</p>
                            <p><strong>Last used:</strong> {getFormattedData(session.lastUsedAt)}</p>
                            <p><strong>Expires:</strong> {getFormattedData(session.expiresAt)}</p>
                        </div>
                        {session.userAgent && (
                            <UserAgentInfoCard userAgent={session.userAgent}/>
                        )}

                        <div>
                            {!session.revoked && (
                                <CustomButton buttonType={"danger"} title={"Close session"} onClick={() => handleDelete(session.sessionId)}/>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
};