import styles from "./CustomTable.module.scss";
import React from "react";

interface CustomTableToolbarProps {
    search: string;
    onSearchChange: (v: string) => void;

    limit: number;
    onLimitChange: (v: number) => void;

    extra?: React.ReactNode;
}

export function CustomTableToolbar({
                                 search,
                                 onSearchChange,
                                 limit,
                                 onLimitChange,
                                 extra,
                             }: CustomTableToolbarProps) {
    return (
        <div style={{ display: "flex", gap: 12 }}>
            <input
                placeholder="Search..."
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
            />

            <select
                value={limit}
                onChange={(e) => onLimitChange(Number(e.target.value))}
            >
                {[10, 20, 50].map((n) => (
                    <option key={n} value={n}>
                        {n}
                    </option>
                ))}
            </select>

            {extra}
        </div>
    );
}

export interface Column<T> {
    key: string;
    title: string;
    width?: number | string;

    render?: (item: T) => React.ReactNode; // кастомный рендер
}

export interface CustomTableProps<T> {
    data: T[];
    columns: Column<T>[];

    loading?: boolean;

    // toolbar
    toolbar?: React.ReactNode;
    renderRow?: (item: T) => React.ReactNode;
    // ключ строки
    getRowKey: (item: T) => string;
}

export function CustomTable<T>({
                                   data,
                                   columns,
                                   renderRow,
                                   toolbar,
                                   getRowKey,
                                   loading,
                                   emptyText = 'No data',
                               }: CustomTableProps<T> & { emptyText?: string }) {

    console.log("data: ", JSON.stringify(data, null, 2));
    return (
        <div className={styles.card}>
            {toolbar}
            <div style={{ overflowX: 'auto', width: '100%' }}>
                <table className={styles.table}>
                    {columns.length > 0 && (
                        <thead>
                        <tr>
                            {columns.map((col) => (
                                <th
                                    key={col.key}
                                    style={col.width ? { width: col.width } : undefined}
                                >
                                    {col.title}
                                </th>
                            ))}
                        </tr>
                        </thead>
                    )}
                    <tbody>
                    {loading ? (
                        <tr>
                            <td colSpan={columns.length}>
                                <div className={styles.loading}>Loading...</div>
                            </td>
                        </tr>
                    ) : data.length === 0 ? (
                        <tr>
                            <td colSpan={columns.length}>
                                <div className={styles.empty}>{emptyText}</div>
                            </td>
                        </tr>
                    ) : (
                        data.map((item) =>
                            renderRow ? (
                                <React.Fragment key={getRowKey(item)}>
                                    {renderRow(item)}
                                </React.Fragment>
                            ) : null
                        )
                    )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}