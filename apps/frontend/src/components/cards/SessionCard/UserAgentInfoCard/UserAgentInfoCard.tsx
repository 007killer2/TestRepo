import styles from "./UserAgentInfoCard.module.scss";
import {ParsedUserAgent} from "@repo/shared";

type UserAgentInfoCardProps = {
    userAgent?: ParsedUserAgent;
}

export const UserAgentInfoCard = ({userAgent }: UserAgentInfoCardProps) => {
    if (!userAgent) return <div className={styles.userAgentInfoCard}>No user agent data</div>;

    const { device, os, browser } = userAgent;

    return (
        <div className={styles.userAgentInfoCard}>
            <div className={styles.section}>
                <h4>Device</h4>
                <p>
                    <span className={styles.label}>Type:</span> {device?.deviceType ?? "Unknown"}
                </p>
                {device?.vendor && (
                    <p>
                        <span className={styles.label}>Vendor:</span> {device.vendor}
                    </p>
                )}
                {device?.model && (
                    <p>
                        <span className={styles.label}>Model:</span> {device.model}
                    </p>
                )}
            </div>

            <div className={styles.section}>
                <h4>Operating System</h4>
                <p>
                    <span className={styles.label}>Name:</span> {os?.name ?? "Unknown"}
                </p>
                {os?.version && (
                    <p>
                        <span className={styles.label}>Version:</span> {os.version}
                    </p>
                )}
            </div>

            <div className={styles.section}>
                <h4>Browser</h4>
                <p>
                    <span className={styles.label}>Name:</span> {browser?.name ?? "Unknown"}
                </p>
                {browser?.version && (
                    <p>
                        <span className={styles.label}>Version:</span> {browser.version}
                    </p>
                )}
            </div>
        </div>
    );
};