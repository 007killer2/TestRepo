import type {TableBlockDto} from "@repo/shared";

type TableComponentProps = {
    data: TableBlockDto["data"],
    className?: string
}

export const TableComponent = ({data, className}: TableComponentProps) => {
    return (
        <table className={className}>
            <thead>
            <tr>
                {data.headers && data.headers.length > 0 && data?.headers.map((header, index) => (
                    <th key={index}>{header}</th>
                ))}
            </tr>
            </thead>
            <tbody>
            {data.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                    {row.map((cell, cellIndex) => (
                        <td key={cellIndex}>{cell}</td>
                    ))}
                </tr>
            ))}
            </tbody>
        </table>
    );
};