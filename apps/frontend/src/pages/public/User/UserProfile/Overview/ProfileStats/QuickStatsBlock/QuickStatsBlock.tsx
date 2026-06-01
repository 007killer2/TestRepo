import styles from "./QuickStatsBlock.module.scss";

type QuickStatsBlockProps = {}

export const QuickStatsBlock = ({}: QuickStatsBlockProps) => {
    return (
        <div className={styles.card}>
            <div className={styles.card_header}>
                <div className={styles.card_title}>Performance & Reach</div>
                <span className={`${styles.badge} ${styles.primary}`}>Last 30 days</span>
            </div>

            <div className={styles.quick_stats}>
                <div className={styles.stat_box}>
                    <div className={styles.stat_label}>Published Mods</div>
                    <div id="statMods" className={styles.stat_value}>—</div>
                </div>
                <div className={styles.stat_box}>
                    <div className={styles.stat_label}>Published Contents</div>
                    <div id="statContents" className={styles.stat_value}>—</div>
                </div>
                <div className={styles.stat_box}>
                    <div className={styles.stat_label}>Average Price</div>
                    <div id="statAvgPrice" className={styles.stat_value}>—</div>
                </div>
                <div className={styles.stat_box}>
                    <div className={styles.stat_label}>Most Expensive Mod</div>
                    <div id="statMaxPrice" className={styles.stat_value}>—</div>
                </div>
                <div className={styles.stat_box}>
                    <div className={styles.stat_label}>Free Mods</div>
                    <div id="statFreeMods" className={styles.stat_value}>—</div>
                </div>
                <div className={styles.stat_box}>
                    <div className={styles.stat_label}>Role</div>
                    <div id="statRole" className={styles.stat_value}>—</div>
                </div>
            </div>
        </div>
    );
};