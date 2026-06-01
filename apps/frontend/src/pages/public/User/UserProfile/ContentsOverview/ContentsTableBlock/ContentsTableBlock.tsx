import styles from "./ContentsTableBlock.module.scss";
import {ContentDto} from "@repo/shared";
import { ContentCellBlock } from "./ContentCellBlock";


type ContentsTableBlockProps = {
    contents: ContentDto[];
}

export const ContentsTableBlock = ({contents}: ContentsTableBlockProps) => {
    return (
        <div style={{
            overflowX: "auto"
        }}>
            <table className={styles.table} id="modsTable">
                <thead>
                <tr>
                    <th>Title</th>
                    <th>ContentType</th>
                    <th>Price</th>
                    <th>Mod</th>
                    <th>Updated</th>
                    <th>Actions</th>
                </tr>
                </thead>
                <tbody>
                {(contents && contents.length > 0) && contents.map((content) => {
                    return <ContentCellBlock key={content.id} content={content} />
                })}
                </tbody>
            </table>
        </div>
    );
};