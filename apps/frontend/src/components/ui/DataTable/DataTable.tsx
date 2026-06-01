import styles from './DataTable.module.scss'
import { Link } from 'react-router-dom'
import { ReactNode } from 'react'
import React from 'react'

// ─── Типы ────────────────────────────────────────────────────────────────────
interface DataTableProps<T> {
    // Карточка-обёртка
    title?:     string
    meta?:      string
    viewAllTo?: string

    // Таблица
    headers:   string[]
    data:      T[]
    getRowKey: (row: T) => string | number
    renderRow: (row: T) => ReactNode
    emptyText?: string

    // Опциональные слоты — есть prop = рендерится
    toolbar?:    ReactNode
    pagination?: ReactNode
}

// ─── Компонент ───────────────────────────────────────────────────────────────
export const DataTable = <T,>({
                                  title, meta, viewAllTo,
                                  headers, data, getRowKey, renderRow,
                                  emptyText = 'No data',
                                  toolbar, pagination,
                              }: DataTableProps<T>) => (
    <div className={styles.card}>

        {(title || viewAllTo) && (
            <div className={styles.cardHead}>
                <div>
                    {title && <p className={styles.cardtitle}>{title}</p>}
                    {meta  && <p className={styles.cardMeta}>{meta}</p>}
                </div>
                {viewAllTo && <Link className={styles.linkSm} to={viewAllTo}>View all →</Link>}
            </div>
        )}

        {toolbar && <div className={styles.toolbar}>{toolbar}</div>}

        <div className={styles.tableWrap}>
            <table className={styles.table}>
                <thead>
                <tr>
                    {headers.map(h => <th key={h}>{h}</th>)}
                </tr>
                </thead>
                <tbody>
                {data.length > 0
                    ? data.map(row => (
                        <React.Fragment key={getRowKey(row)}>
                            {renderRow(row)}
                        </React.Fragment>
                    ))
                    : (
                        <tr>
                            <td colSpan={headers.length}>
                                <p className={styles.empty}>{emptyText}</p>
                            </td>
                        </tr>
                    )
                }
                </tbody>
            </table>
        </div>

        {pagination && <div className={styles.pagination}>{pagination}</div>}
    </div>
)