import styles from "./Overview.module.scss";
import React, {useState} from "react";
import {EnumResourceType} from "@repo/shared";
import {useGetAllResourcesQuery, useGetResourcesStatsQuery} from "@frontend/api/API";
import {useModal, useProfilePermissions} from "@frontend/context";
import {KPIItem} from "@frontend/types/types";
import {
    ActivityBlock,
    ActivityItem
} from "@frontend/pages/public/User/UserProfile/Overview/ProfileStats/ActivityBlock/ActivityBlock";
import {DonutChart, KPIBlock, StatusBarCard} from "@frontend/components/ui";
import {ResourceTable} from "@frontend/components/resource";
import {Link, useParams} from "react-router-dom";
import {ROUTES} from "@frontend/routes/routes";
import {CustomButton, ModeToggle} from "@frontend/components/inputs";

export const Overview = () => {
    const {userId} = useParams();
    const [currentType, setCurrentType] = useState<EnumResourceType>(
        EnumResourceType.MOD
    );
    const {data: resourceData} = useGetAllResourcesQuery({
        type: currentType,
        authorId: userId,
        page: 1,//page,
        limit: 5,//limit,
    });
    const perms = useProfilePermissions();

    const {data: statsData} = useGetResourcesStatsQuery({
        type: currentType,
        userId: userId,
    });

    const {openModal} = useModal();

    const kpiBlocks: KPIItem[] = [
        {label: `Total ${currentType}`, value: resourceData?.meta?.total ?? 0, trend: {type: "none", value: "All time"}},
        {label: `Paid ${currentType}`, value: statsData?.paid ?? 0, trend: {type: "none", value: "Monetized"}},
        {label: `Free ${currentType}`, value: statsData?.free ?? 0, trend: {type: "none", value: "Community"}},
        {label: "Avg Prices", value: statsData?.avgPrice ?? 0, trend: {type: "down", value: "Across paid mods"}},
    ]

    const freeCount = kpiBlocks[2].value;
    const paidCount = kpiBlocks[1].value;

    const resourceDataStats = [
        { label: 'Free', value: freeCount, color: 'var(--color-success)' },
        { label: 'Paid', value: paidCount, color: 'var(--color-warning)' },
        // { label: 'Pro', value: 120, color: 'var(--color-primary)' },
        // { label: 'Removed', value: 45, color: 'var(--color-error)' }
    ];

    const statusData = Object.entries(statsData?.byType ?? {}).map(([type, count]) => ({
        label: type,
        value: count,
        color: 'var(--color-success)'
    }));

    const ACTIVITY: ActivityItem[] = [
        {
            icon: "↑",
            iconStyle: {
                bg: "var(--c-success-dim)",
                color: "var(--color-success)",
            },
            text: [
                { type: "bold", value: "vexcraft" },
                { type: "text", value: " published Dark Souls Combat" },
            ],
            time: "2h ago",
        },
        {
            icon: "✎",
            iconStyle: {
                bg: "var(--c-sky-dim)",
                color: "var(--color-primary)",
            },
            text: [
                { type: "text", value: "Admin updated HD Texture Pack metadata" },
            ],
            time: "5h ago",
        },
        {
            icon: "◎",
            iconStyle: {
                bg: "var(--c-warning-dim)",
                color: "var(--color-warning)",
            },
            text: [
                { type: "text", value: "Physics Overhaul moved to " },
                { type: "bold", value: "review" },
            ],
            time: "1d ago",
        },
        {
            icon: "×",
            iconStyle: {
                bg: "var(--c-error-dim)",
                color: "var(--color-error)",
            },
            text: [
                { type: "text", value: "Removed " },
                { type: "bold", value: "Broken World Mod" },
                { type: "text", value: " (TOS)" },
            ],
            time: "2d ago",
        },
        {
            icon: "↑",
            iconStyle: {
                bg: "var(--c-success-dim)",
                color: "var(--color-success)",
            },
            text: [
                { type: "bold", value: "i18ndev" },
                { type: "text", value: " published Locale Switcher" },
            ],
            time: "4d ago",
        },
    ];

    const handleCreateResource = () => {
        openModal("createResource", {userId: userId ?? ""});
    }



    const arr = Object.values(EnumResourceType).map((el) => {
        return {
            value: el,
            label: el,
            title: el,
        }
    })

    return (
        <main className={styles.page}>
            <section className={styles.header}>
                <div className={styles.headerTitle}>
                    <h1>Resources Overview</h1>
                    <p>Manage, analyze and maintain all your published resources</p>
                </div>
                {perms.isOwner && (
                    <div className={styles.headerActions}>
                        <CustomButton disabled className={styles.btn}>Import</CustomButton>
                        <CustomButton disabled className={styles.btn}>Bulk Edit</CustomButton>
                        <CustomButton onClick={handleCreateResource} className={`${styles.btn} ${styles.primary}`}>Create resource</CustomButton>
                    </div>
                )}
            </section>
            <section className={styles.tabs}>
                <ModeToggle onChange={(type) => setCurrentType(type)} options={arr} value={currentType}/>
            </section>
            <KPIBlock kpiBlocks={kpiBlocks}/>
            <section className={styles.layout}>
                <ResourceTable
                    headerLink={<Link className={styles.linkSm} to={ROUTES.PROFILE.RESOURCES.ROOT.build({userId: userId ?? ''})}>
                        View all →
                    </Link>}
                    resources={resourceData?.items ?? []} resType={currentType}/>

                <div className={styles.side}>
                    <DonutChart
                        title="Resource Distribution"
                        totalLabel="Total"
                        items={resourceDataStats}
                    />
                    <StatusBarCard
                        title="Resource status"
                        subtitle="by resourceStatus"
                        items={statusData}
                    />

                    <ActivityBlock title={"Recent Activity"} activityList={ACTIVITY}/>
                </div>
            </section>
        </main>
    );
};