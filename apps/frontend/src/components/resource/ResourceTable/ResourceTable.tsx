import styles from "./ResourceTable.module.scss";
import {AvatarCircle} from "@frontend/components/ui";
import {Badge} from "@frontend/components/badges";
import {isBadgeVariant} from "@frontend/components/badges/Badge/badge.config";
import {EnumResourceType, ResourceDto} from "@repo/shared";
import {ProductPrice} from "@frontend/components/resource";
import {Link} from "react-router-dom";
import {ROUTES} from "@frontend/routes/routes";
import React, {ReactNode} from "react";


function fmtDate(iso: string) {
    const d = new Date(iso)
    return d.toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' })
}

type ResourceTableProps = {
    resources: ResourceDto[];
    resType: EnumResourceType;
    pagination?: ReactNode,
    actionsCell?: ReactNode,
    headerLink?: ReactNode,
}
export const ResourceTable = ({resources, resType, actionsCell, pagination, headerLink}: ResourceTableProps) => {
    const renderResource = (res: ResourceDto) => {

        switch (res.type) {
            case "mod":
                return (
                    <tr key={res.id}>
                        <td>
                            <div className={styles.resCell}>
                                <AvatarCircle avatar={res.images[0]} avatarSize={"45"}/>
                                <div>
                                    <div className={styles.title}>{res.name}</div>
                                    <div className={styles.subtitle}>{res.slug}</div>
                                </div>
                            </div>
                        </td>
                        <td>
                            <ProductPrice price={res.price}/>
                        </td>
                        <td>
                            <Badge label={res.resourceStatus} variant={res.resourceStatus}/>
                        </td>
                        <td>
                            <Badge label={res.devStatus} variant={res.devStatus}/>
                        </td>
                        <td>
                            {res.modLoader && res.modLoader.length > 0 && (
                                res.modLoader.slice(0, 2).map((el) => {
                                    return <Badge key={el} label={el} variant={el}/>
                                })
                            )}
                        </td>
                        <td>
                            {res.mcVersion && res.mcVersion.length > 0 && (
                                res.mcVersion.slice(0, 2).map((el) => {
                                    return <Badge
                                        key={el}
                                        label={el}
                                        variant={isBadgeVariant(el) ? el : 'other'}
                                    />
                                })
                            )}
                        </td>
                        <td className={`${styles.mono}`}>
                            <span>{fmtDate(res.createdAt)}</span>
                        </td>
                        <td className={styles.mono}>
                            <span>{res.authorsCount}</span>
                        </td>
                        {actionsCell && actionsCell}
                    </tr>
                );
            case "plugin":
                return (
                    <tr key={res.id}>
                        <td>
                            <div className={styles.res_cell}>
                                <AvatarCircle avatar={res.images[0]} avatarSize={"45"}/>
                                <div>
                                    <div className={styles.title}>{res.name}</div>
                                </div>
                            </div>
                        </td>
                        <td>
                            <ProductPrice price={res.price}/>
                        </td>
                        <td>
                            <Badge label={res.resourceStatus} variant={res.resourceStatus}/>
                        </td>
                        <td>
                            <Badge label={res.devStatus} variant={res.devStatus}/>
                        </td>
                        <td>
                            {res.serverCore && res.serverCore.length > 0 && (
                                res.serverCore.slice(0, 2).map((el) => {
                                    return <Badge key={el} label={el} variant={el}/>
                                })
                            )}
                        </td>
                        <td className={`${styles.mono}`}>
                            <span>{fmtDate(res.createdAt)}</span>
                        </td>
                        <td className={styles.mono}>
                            <span>{res.authorsCount}</span>
                        </td>
                        {actionsCell && actionsCell}
                    </tr>
                )
            default:
                return null;

        }
    }
    const MOD_HEADS = ['Resource', 'Price', 'Status', 'Dev status', 'Loaders', 'MC versions', 'Created', 'Authors']
    const PLUGIN_HEADS = ['Resource', 'Price', 'Status', 'Dev status', 'Server core', 'Created', 'Authors']

    const renderHeader = (type: EnumResourceType) => {

        switch (type) {
            case "mod":
                return MOD_HEADS;
            case "plugin":
                return PLUGIN_HEADS;
            default:
                return MOD_HEADS;

        }
    }

    return (
        <div className={styles.card}>
            <div className={styles.cardHead}>
                <div>
                    <div className={styles.cardTitle} id="tableTitle">Recent {resType}s</div>
                    <div className={styles.cardMeta}>Sorted by createdAt desc</div>
                </div>
                {headerLink && headerLink}
            </div>
            <div className={styles.tableWrap}>
                <table className={styles.table}>
                    <thead>
                    <tr id="tableHead">
                        {renderHeader(resType).map((el, index) => {
                            return <th key={index}>{el}</th>
                        })}
                    </tr>
                    </thead>
                    <tbody id="tableBody">
                    {resources.length > 0 ? (
                        resources.map((item) => renderResource(item))
                    ) : (
                        <tr>
                            <td colSpan={renderHeader(resType).length}>
                                <div className={styles.emptyState}>
                                    <h3>No resources</h3>
                                </div>
                            </td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>

            {pagination && <div className={styles.pagination}>{pagination}</div>}
        </div>
    );
};