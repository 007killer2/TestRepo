import styles from "./Overview.module.scss";
import {Link, useParams} from "react-router-dom";
import {useModal, useProfilePermissions} from "@frontend/context";
import {useGetAllContentsQuery, useGetAllResourcesQuery, useGetContentsStatsQuery} from "@frontend/api/API";
import {KPIItem} from "@frontend/types/types";
import {CustomButton} from "@frontend/components/inputs";
import {DonutChart, KPIBlock, StatusBarCard} from "@frontend/components/ui";
import {ROUTES} from "@frontend/routes/routes";
import {useTypedNavigate} from "@frontend/hooks";
import {ContentsTable} from "@frontend/components/content";
import React from "react";


export const Overview = () => {

    const {userId} = useParams();
    const navigate = useTypedNavigate();
    const perms = useProfilePermissions();

    const {openModal, closeModal} = useModal();

    const {data: resourcesData} = useGetAllResourcesQuery({
        authorId: userId ?? ""
    });

    const {data: contentsData} = useGetAllContentsQuery({
        limit: 5,
        page: 1,
        creatorId: userId ?? ""
    });

    const {data: contentsStats} = useGetContentsStatsQuery({
        userId: userId ?? ""
    });

    const statusData = Object.entries(contentsStats?.byType ?? {}).map(([type, count]) => ({
        label: type,
        value: count,
        color: 'var(--color-success)'
    }));

    const kpiBlocks: KPIItem[] = [
        {label: "Total contents", value: contentsData?.meta?.total ?? 0, trend: {type: "none", value: "All time"}},
        {label: "Paid contents", value: contentsStats?.paid ?? 0, trend: {type: "none", value: "Monetized"}},
        {label: "Free contents", value: contentsStats?.free ?? 0, trend: {type: "none", value: "Community"}},
        {label: "Avg Prices", value: contentsStats?.avgPrice ?? 0, trend: {type: "down", value: "Across paid contents "}}
    ];

    const freeCount = kpiBlocks[2].value;
    const paidCount = kpiBlocks[1].value;

    const dataStats = [
        { label: 'Free', value: freeCount, color: 'var(--color-success)' },
        { label: 'Paid', value: paidCount, color: 'var(--color-warning)' },
        // { label: 'Pro', value: 120, color: 'var(--color-primary)' },
        // { label: 'Removed', value: 45, color: 'var(--color-error)' }
    ];

    const handleCreateContent = () => {
        openModal("createContent", {
            resources: resourcesData?.items ?? [],
            useLocalMods: true
        });
    }

    const handleClick = (id: string) => {
        closeModal(1);
        openModal("viewContent", {contentId: id});
    }

    const handleEditClick = (id: string) => {
        closeModal(1);
        navigate(ROUTES.ADMIN.CONTENTS.EDIT, {contentId: id});
    }


    const handleOpenMore = (id: string) => {
        openModal("otherModal", {
            title: "Other",
            size: "sm",
            content: (
                <div className={styles.otherModal}>
                    <CustomButton onClick={() => handleEditClick(id)} className={styles.btn}>Edit</CustomButton>
                    <CustomButton onClick={() => handleClick(id)} className={styles.btn}>View</CustomButton>
                    <CustomButton disabled className={styles.btn}>Stats</CustomButton>
                </div>
            )
        });
    }

    console.log("contentsStats: ", contentsStats);
    return (
        <main className={styles.page}>

            <section className={styles.header}>
                <div className={styles.headerTitle}>
                    <h1>Contents Overview</h1>
                    <p>Manage, analyze and maintain all your published contents</p>
                </div>
                {perms.isOwner && (
                    <div className={styles.headerActions}>
                        <CustomButton disabled className={styles.btn}>Import</CustomButton>
                        <CustomButton disabled className={styles.btn}>Bulk Edit</CustomButton>
                        <CustomButton onClick={handleCreateContent} className={`${styles.btn} ${styles.primary}`}>Create content</CustomButton>
                    </div>
                )}
            </section>

            <KPIBlock kpiBlocks={kpiBlocks}/>

            <section className={styles.layout}>
                <ContentsTable
                    headerLink={<Link className={styles.linkSm}
                                      to={ROUTES.PROFILE.CONTENTS.ROOT.build({userId: userId ?? ''})}>
                        View all →
                    </Link>}
                    contents={contentsData?.items ?? []} />

                <div className={styles.side}>

                    <DonutChart items={dataStats} title={'Contents'} totalLabel={'Total'} />

                    <StatusBarCard
                        title="Contents status"
                        subtitle="by contentsStatus"
                        items={statusData}
                    />
                </div>
            </section>

        </main>
    );
};