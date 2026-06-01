import styles from "./DonutChart.module.scss";

type DonutChartProps = {
    items: any[];
    title: string;
    totalLabel: string;
}

export const DonutChart = ({items, title, totalLabel}: DonutChartProps) => {
    const radius = 34;
    const circumference = 2 * Math.PI * radius;

    const safeItems = items.map(item => ({
        ...item,
        value: Number(item.value) || 0
    }));

    const totalValue = safeItems.reduce((acc, item) => acc + item.value, 0);

    // Вспомогательная переменная для отслеживания смещения (offset) каждого сегмента
    let cumulativeValue = 0;

    if (totalValue === 0) {
        return <div className={styles.card}>No data</div>;
    }

    return (
        <div className={styles.card}>
            <div className={styles.cardHead}>
                <div className={styles.cardTitle}>{title}</div>
            </div>
            <div className={styles.donutWrap}>
                <svg viewBox="0 0 90 90" className={styles.donutSvg}>
                    {/* Фоновый круг */}
                    <circle cx="45" cy="45" r={radius} className={styles.circleBg} />

                    {/* Динамические сегменты */}
                    {safeItems.map((item, index) => {
                        const percent = item.value / totalValue;

                        const segmentLength = percent * circumference;
                        const offset = (cumulativeValue / totalValue) * circumference;

                        cumulativeValue += item.value;

                        if (!isFinite(segmentLength) || !isFinite(offset)) return null;

                        return (
                            <circle
                                key={index}
                                cx="45"
                                cy="45"
                                r={radius}
                                className={styles.segment}
                                style={{
                                    stroke: item.color,
                                    strokeDasharray: `${segmentLength} ${circumference}`,
                                    strokeDashoffset: -offset,
                                }}
                            />
                        );
                    })}

                    {/* Текст в центре (например, значение первого элемента или общий итог) */}
                    <text x="45" y="41" className={styles.donutPct}>
                        {totalValue.toLocaleString()}
                    </text>
                    <text x="45" y="54" className={styles.donutLabel}>
                        {totalLabel.toUpperCase()}
                    </text>
                </svg>

                <div className={styles.donutLegend}>
                    {items.map((item, index) => (
                        <div key={index} className={styles.leg}>
                            <div
                                className={styles.legDot}
                                style={{ background: item.color }}
                            />
                            <span className={styles.legLabel}>{item.label}</span>
                            <span className={styles.legVal}>{item.value.toLocaleString()}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};