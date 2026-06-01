import styles from './LineChartWidget.module.scss'

// ─── Типы ────────────────────────────────────────────────────────────────────

export interface ChartDataset {
    label:  string
    values: number[]
    color?: string   // CSS-переменная или hex. Дефолт: --color-primary
}

interface LineChartWidgetProps {
    datasets:  ChartDataset[]
    labels:    string[]          // подписи по оси X
    height?:   number            // высота SVG в px, дефолт: 80
    title?:    string
    meta?:     string,
    weight?:     number,
}

// ─── Утилиты ─────────────────────────────────────────────────────────────────

function normalizeValues(values: number[], min: number, max: number, height: number, padding = 6): number[] {
    const range = max - min || 1
    return values.map((v) => padding + ((max - v) / range) * (height - padding * 2))
}

function buildPolyline(xs: number[], ys: number[]): string {
    return xs.map((x, i) => `${x},${ys[i]}`).join(' ')
}

function buildArea(xs: number[], ys: number[], height: number): string {
    const line = buildPolyline(xs, ys)
    const first = `${xs[0]},${height}`
    const last  = `${xs[xs.length - 1]},${height}`
    return `${first} ${line} ${last}`
}

// ─── Компонент ───────────────────────────────────────────────────────────────

export const LineChartWidget = ({
                              datasets,
                              labels,
                              height = 80,
                              title,
                              meta, weight = 2
                          }: LineChartWidgetProps) => {
    const width = 400  // viewBox — растягивается через CSS

    const allValues = datasets.flatMap((d) => d.values)
    const min = Math.min(...allValues)
    const max = Math.max(...allValues)

    const step = width / (labels.length - 1 || 1)
    const xs   = labels.map((_, i) => i * step)

    return (
        <div className={styles.card}>
            {(title || meta) && (
                <div className={styles.head}>
                    {title && <span className={styles.title}>{title}</span>}
                    {meta  && <span className={styles.meta}>{meta}</span>}
                </div>
            )}

            <div className={styles.body}>
                <svg
                    className={styles.svg}
                    viewBox={`0 0 ${width} ${height}`}
                    preserveAspectRatio="none"
                >
                    {datasets.map((dataset, di) => {
                        const ys    = normalizeValues(dataset.values, min, max, height)
                        const color = dataset.color ?? 'var(--color-primary)'

                        return (
                            <g key={di}>
                                <polygon
                                    points={buildArea(xs, ys, height)}
                                    fill={color}
                                    fillOpacity={0.08}
                                    stroke="none"
                                />
                                <polyline
                                    points={buildPolyline(xs, ys)}
                                    fill="none"
                                    stroke={color}
                                    strokeWidth={weight}
                                    strokeLinejoin="round"
                                    strokeLinecap="round"
                                />
                            </g>
                        )
                    })}
                </svg>

                <div className={styles.xAxis}>
                    {labels.map((label) => (
                        <span key={label} className={styles.xLabel}>
                            {label}
                        </span>
                    ))}
                </div>

                {datasets.length > 1 && (
                    <div className={styles.legend}>
                        {datasets.map((dataset, di) => (
                            <div key={di} className={styles.legendItem}>
                                <span
                                    className={styles.legendDot}
                                    style={{ background: dataset.color ?? 'var(--color-primary)' }}
                                />
                                <span className={styles.legendLabel}>{dataset.label}</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}