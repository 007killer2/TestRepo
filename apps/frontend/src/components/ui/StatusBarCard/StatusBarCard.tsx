import styles from './StatusBarCard.module.scss';


type StatusItem = {
    // id: number;
    label: string;
    color: string;
    value: number;
}

type StatusBarCard = {
    title: string;
    subtitle: string;
    items: StatusItem[];
}
export const StatusBarCard = ({title, subtitle, items = []}: StatusBarCard) => {
    // Находим максимальное значение, чтобы рассчитать пропорции
    const maxValue = Math.max(...items.map(item => item.value), 0);

    return (
        <div className={styles.card}>
            <div className={styles.cardHead}>
                <div className={styles.cardTitle}>{title}</div>
                {subtitle && <div className={styles.cardMeta}>{subtitle}</div>}
            </div>

            <div className={styles.statBars}>
                {items.map((item, index) => {
                    // Вычисляем ширину в процентах
                    const widthPercent = maxValue > 0 ? (item.value / maxValue) * 100 : 0;

                    return (
                        <div key={index} className={styles.sbarItem}>
                            <div className={styles.sbarTop}>
                                <span className={styles.sbarLabel}>{item.label}</span>
                                <span className={styles.sbarVal}>{item.value.toLocaleString()}</span>
                            </div>
                            <div className={styles.sbarTrack}>
                                <div
                                    className={styles.sbarFill}
                                    style={{
                                        width: `${widthPercent}%`,
                                        backgroundColor: item.color || 'var(--color-primary)'
                                    }}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};