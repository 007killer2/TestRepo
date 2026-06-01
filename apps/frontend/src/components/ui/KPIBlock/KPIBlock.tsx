import styles from "./KPIBlock.module.scss";
import {KPIItem} from "@frontend/types/types";

type KPIBlockProps = {
    // kpiStats: any;
    kpiBlocks: KPIItem[];
}

export const KPIBlock = ({kpiBlocks}: KPIBlockProps) => {

    const getColorByType = (type: "down" | "up" | "none") => {
        switch (type) {
            case "down":
                return styles.down;
            case "up":
                return styles.up;
            default:
                return "";//styles.none;
        }
    }

    return (
        <section className={styles.kpi_grid}>
            {kpiBlocks.map((block, index) => (
                <div key={index} className={styles.kpi_card}>
                    <div className={styles.kpi_label}>
                        <span>{block.label}</span>
                    </div>
                    <div className={styles.kpi_value}>
                        <h4>{block.value}</h4>
                    </div>
                    <div className={`${styles.kpi_trend} ${getColorByType(block.trend.type)}`}>
                        <span>{block.trend.value}</span>
                    </div>
                </div>
            ))}
        </section>
    );
};