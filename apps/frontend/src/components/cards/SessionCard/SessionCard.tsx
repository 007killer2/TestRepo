import styles from "./SessionCard.module.scss";
import {SessionUi} from "@repo/shared";
import {getFormattedData} from "@frontend/utils/utils";
import {UserAgentInfoCard} from "@frontend/components/cards";

type SessionCardProps = {
    session: SessionUi;
}

export const SessionCard = ({session}: SessionCardProps) => {
    return (
        <div className={styles.sessionCard} key={session.sessionId}>
            <p><strong>IP:</strong> {session.ip ?? "Unknown"}</p>
            <p><strong>Session ID:</strong> {session.sessionId}</p>
            <p><strong>Expires At:</strong> {getFormattedData(session.expiresAt)}</p>

            {session.userAgent && <UserAgentInfoCard userAgent={session.userAgent}/>}
        </div>
    );
};