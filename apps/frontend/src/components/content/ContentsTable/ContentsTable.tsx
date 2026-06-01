import styles from "./ContentsTable.module.scss";
import {Link} from "react-router-dom";
import {ROUTES} from "@frontend/routes/routes";
import {ContentDto, EnumResourceType, ResourceDto} from "@repo/shared";
import {AvatarCircle} from "@frontend/components/ui";
import {ProductPrice} from "@frontend/components/resource";
import {Badge} from "@frontend/components/badges";
import {isBadgeVariant} from "@frontend/components/badges/Badge/badge.config";
import React, {ReactNode} from "react";



function fmtDate(iso: string) {
    const d = new Date(iso)
    return d.toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' })
}



type ContentsTableProps = {
    contents: ContentDto[];

    pagination?: ReactNode,
    actionsCell?: ReactNode,
    headerLink?: ReactNode,
    // resType: EnumResourceType;
}

export const ContentsTable = ({contents, pagination, actionsCell, headerLink}: ContentsTableProps) => {
    const renderContent = (res: ContentDto) => {
        return (
            <tr key={res.id}>
                <td>
                    <div className={styles.resCell}>
                        <AvatarCircle avatar={res.images[0]} avatarSize={"45"}/>
                        <div>
                            <div className={styles.title}>{res.title}</div>
                            {/*<div className={styles.subtitle}>{res.id}</div>*/}
                        </div>
                    </div>
                </td>
                <td className={styles.mono}>
                    <span>{res.resourceId?.slug}</span>
                </td>
                <td>
                    <ProductPrice price={res.price}/>
                </td>
                <td>
                    <Badge label={res.contentType} variant={res.contentType}/>
                </td>
                {/*<td>*/}
                {/*    <Badge label={res.devStatus} variant={res.devStatus}/>*/}
                {/*</td>*/}
                {/*<td>*/}
                {/*    {res.modLoader && res.modLoader.length > 0 && (*/}
                {/*        res.modLoader.slice(0, 2).map((el) => {*/}
                {/*            return <Badge label={el} variant={el}/>*/}
                {/*        })*/}
                {/*    )}*/}
                {/*</td>*/}
                {/*<td>*/}
                {/*    {res.mcVersion && res.mcVersion.length > 0 && (*/}
                {/*        res.mcVersion.slice(0, 2).map((el) => {*/}
                {/*            return <Badge*/}
                {/*                key={el}*/}
                {/*                label={el}*/}
                {/*                variant={isBadgeVariant(el) ? el : 'other'}*/}
                {/*            />*/}
                {/*        })*/}
                {/*    )}*/}
                {/*</td>*/}
                <td className={`${styles.mono}`}>
                    <span>{fmtDate(res.createdAt)}</span>
                </td>
                {/*<td className={styles.mono}>*/}
                {/*    <span>{res.authorsCount}</span>*/}
                {/*</td>*/}
            </tr>
        );
    }
    const MOD_HEADS = ['Content', 'Resource', 'Price', 'Content type', 'Created']

    const renderHeader = () => {

        return MOD_HEADS;
    }

    return (
        <div className={styles.card}>
            <div className={styles.cardHead}>
                <div>
                    <div className={styles.cardTitle} id="tableTitle">Recent contents</div>
                    <div className={styles.cardMeta}>Sorted by createdAt desc</div>
                </div>
                {headerLink && headerLink}
            </div>
            <div className={styles.tableWrap}>
                <table className={styles.table}>
                    <thead>
                    <tr id="tableHead">
                        {renderHeader().map((el, index) => {
                            return <th key={index}>{el}</th>
                        })}
                    </tr>
                    </thead>
                    <tbody id="tableBody">
                    {contents.length > 0 ? (
                        contents.map((item) => renderContent(item))
                    ) : (
                        <tr>
                            <td colSpan={renderHeader().length}>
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