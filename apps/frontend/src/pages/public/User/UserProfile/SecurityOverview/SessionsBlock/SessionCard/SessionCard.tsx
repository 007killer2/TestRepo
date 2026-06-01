import styles from "./SessionCard.module.scss";
import {SessionUi} from "@repo/shared";
import {useDeleteSession} from "@frontend/utils/customHooks";
import {getFormattedData} from "@frontend/utils/utils";
import {CustomButton} from "@frontend/components/inputs";

type SessionCardProps = {
    session: SessionUi;
}

export const SessionCard = ({session}: SessionCardProps) => {
    // const [deleteUserSessionFn] = useDeleteUserSessionMutation();
    // const {openModal, closeModal} = useModal();
    // const dispatch = useAppDispatch();
    const handleDelete = useDeleteSession();

    // const deleteSession = async (sessionId: string) => {
    //     const result = await deleteUserSessionFn({ sessionId }).unwrap();
    //     toast.success(result.message, { autoClose: 3000 });
    //     handleLogout(dispatch, navigate);
    // };

    //TODO: На будущее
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

    console.log("Session: ", session);

    return (
        <div key={session.sessionId} className={styles.session_card}>
            <div className={styles.session_meta}>
                <strong>
                    {session.userAgent
                        ? `${session.userAgent.browser.name} • ${session.userAgent.os.name} • ${session.userAgent.device.deviceType}`
                        : 'Unknown device'}
                </strong>
                <span>{session.ip || 'Unknown IP'} • Last used {getFormattedData(session.lastUsedAt)}</span>
            </div>
            <div>
                {session.isCurrent ? (
                    <span className={`${styles.badge} ${styles.primary}`}>Current</span>
                ) : session.revoked ? (
                    <span className={`${styles.badge} ${styles.warn}`}>Revoked</span>
                ) : (
                    <CustomButton buttonType={"danger"} onClick={() => handleDelete(session.sessionId)}>Revoke</CustomButton>
                )}
            </div>
        </div>
    );
};