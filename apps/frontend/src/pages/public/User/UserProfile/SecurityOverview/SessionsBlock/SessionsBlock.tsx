import { SessionCard } from "./SessionCard";
import styles from "./SessionsBlock.module.scss";
import {SessionUi} from "@repo/shared";

type SessionsBlockProps = {
    sessions: SessionUi[];
}

export const SessionsBlock = ({sessions}: SessionsBlockProps) => {
    return (
        <div className={styles.card}>
            <div className={styles.card_header}>
                <div className={styles.card_title}>Active Sessions</div>
                <span className={`${styles.badge} ${styles.primary}`}>Security</span>
            </div>

            <div id="sessionsList" className={styles.list}>
                {(sessions && sessions.length > 0) && sessions.map((session) => (
                    <SessionCard key={session.sessionId} session={session} />
                ))}
            </div>
        </div>
    );
};