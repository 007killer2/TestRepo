import styles from "./PluginsTableBlock.module.scss";
import {ResourceDto} from "@repo/shared";
import {
    PluginCellBlock
} from "@frontend/pages/public/User/UserProfile/PluginsOverview/PluginsTableBlock/PluginCellBlock/PluginCellBlock";

type PluginsTableBlockProps = {
    resources: ResourceDto[];
}

export const PluginsTableBlock = ({resources}: PluginsTableBlockProps) => {

    console.log("resources: ", resources);

    return (
        <div style={{
            overflowX: "auto"
        }}>
            <table className={styles.table} id="modsTable">
                <thead>
                <tr>
                    <th>Mod</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th>Dev Status</th>
                    <th>Price</th>
                    <th>Contents</th>
                    <th>Updated</th>
                    <th>Actions</th>
                </tr>
                </thead>
                <tbody>
                {(resources && resources.length > 0) && resources.map((resource) => {
                    return <PluginCellBlock key={resource.id} res={resource} />
                })}
                </tbody>
            </table>
        </div>
    );
};