import styles from "./DashboardStatsList.module.scss";
import { DashboardStatsCard } from "./DashboardStatsCard";
import {StatItem} from "@frontend/pages/admin/Dashboard/Dashboard";

type DashboardStatsListProps = {
    stats: StatItem[];
}

export const DashboardStatsList = ({stats}: DashboardStatsListProps) => {

    return (
        <section className={styles.dashboardStatsSection}>
            <h2>Stats</h2>
            {/*TODO: Переписать на отдельные компоненты*/}
            <div className={styles.dashboardStatsContainer}>
                {stats.map((stat) => (
                    <DashboardStatsCard
                        key={stat.title}
                        title={stat.title}
                        elementsCount={stat.elementsCount}
                        isSuccess={stat.isSuccess}
                        isError={stat.isError}
                    />
                ))}
            </div>

        </section>
    );
};