import styles from "./ModsTableBlock.module.scss";
import {ResourceDto} from "@repo/shared";
import {ModCellBlock} from "./ModCellBlock";


type ModsTableBlockProps = {
    resources: ResourceDto[];
    rowsArray: string[];
}

export const ModsTableBlock = ({resources, rowsArray}: ModsTableBlockProps) => {

    console.log("resources: ", resources);

    return (
        <div style={{
            overflowX: "auto",
            width: "100%"
        }}>
            <table className={styles.table} id="modsTable">
                <thead>
                <tr>
                    {rowsArray.map((row) => (
                        <th key={row}>{row}</th>
                    ))}
                    {/*<th>Mod</th>*/}
                    {/*<th>Type</th>*/}
                    {/*<th>Status</th>*/}
                    {/*<th>Dev Status</th>*/}
                    {/*<th>Price</th>*/}
                    {/*<th>Contents</th>*/}
                    {/*<th>Updated</th>*/}
                    {/*<th>Actions</th>*/}
                </tr>
                </thead>
                <tbody>
                {(resources && resources.length > 0) && resources.map((resource) => {
                    return <ModCellBlock key={resource.id} mod={resource} />
                })}
                </tbody>
            </table>
        </div>
    );
};