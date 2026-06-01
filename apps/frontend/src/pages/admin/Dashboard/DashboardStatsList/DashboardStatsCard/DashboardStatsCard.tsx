import styles from "./DashboardStatsCard.module.scss";
import {Loader} from "@frontend/components/ui";

type DashboardStatsCardProps = {
    title: string;
    elementsCount: number;
    isSuccess: boolean;
    isError: boolean;
}

export const DashboardStatsCard = ({title, elementsCount, isSuccess, isError}: DashboardStatsCardProps) => {

    return (
        <div className={styles.dashboardStatsCard}>
            <p className={styles.dashboardStatsCard__Header}>{title}</p>
            {isSuccess ? (
                <p className={styles.dashboardStatsCard__Count}>{elementsCount}</p>
            ) : isError ? (
                <p className={styles.dashboardStatsCard__Count}>0</p>
            ) : <Loader />}
        </div>
    );
};