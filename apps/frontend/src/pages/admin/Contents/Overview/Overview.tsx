import styles from "./Overview.module.scss";
import React, {useState} from "react";
import {EnumContentType, EnumResourceType} from "@repo/shared";
import {useGetAllContentsQuery, useGetAllResourcesQuery, useGetResourcesStatsQuery} from "@frontend/api/API";
import {useModal} from "@frontend/context";
import {KPIItem} from "@frontend/types/types";
import {
    ActivityBlock,
    ActivityItem
} from "@frontend/pages/public/User/UserProfile/Overview/ProfileStats/ActivityBlock/ActivityBlock";
import {AvatarCircle, DataTable, DonutChart, KPIBlock, StatusBarCard} from "@frontend/components/ui";
import {ProductPrice, ResourceTable} from "@frontend/components/resource";
import {ContentsTable} from "@frontend/components/content";
import {Badge} from "@frontend/components/badges";
import {fmtDate} from "@frontend/utils/timeUtils";
import {CustomButton} from "@frontend/components/inputs";
import {MoreIcon} from "@frontend/components/icons";
import {ROUTES} from "@frontend/routes/routes";
import {useTypedNavigate} from "@frontend/hooks";

export const Overview = () => {
    const {closeModal} = useModal();
    const navigate = useTypedNavigate();
    const [currentType, setCurrentType] = useState<EnumResourceType>(
        EnumResourceType.MOD
    );
    const [limit, setLimit] = useState(5);
    const {data: contentsData} = useGetAllContentsQuery({
        // type: currentType
    });

    const {data: resourcesData} = useGetAllResourcesQuery({

    });

    const options = Object.values(EnumContentType).map((el) => ({
        label: el,
        value: el
    }));

    // const {data: statsData} = useGetResourcesStatsQuery({
    //     type: currentType
    // });

    const pages = contentsData?.meta?.pages ?? 0;

    const {openModal} = useModal();

    const [arrIndex, setArrIndex] = useState<number>(0);

    const kpiBlocks: KPIItem[] = [
        {label: `Total ${currentType}`, value: contentsData?.meta?.total ?? 0, trend: {type: "none", value: "All time"}},
        {label: `Paid ${currentType}`, value: 0, trend: {type: "none", value: "Monetized"}},
        {label: `Free ${currentType}`, value: 0, trend: {type: "none", value: "Community"}},
        {label: "Avg Prices", value: 0, trend: {type: "down", value: "Across paid mods"}},
    ]

    const freeCount = kpiBlocks[2].value;
    const paidCount = kpiBlocks[1].value;

    const resourceDataStats = [
        { label: 'Free', value: freeCount, color: 'var(--color-success)' },
        { label: 'Paid', value: paidCount, color: 'var(--color-warning)' },
        // { label: 'Pro', value: 120, color: 'var(--color-primary)' },
        // { label: 'Removed', value: 45, color: 'var(--color-error)' }
    ];

    const statusData = [
        { label: 'Active', value: 842, color: 'var(--color-success)' },
        { label: 'Pending', value: 156, color: 'var(--color-warning)' },
        { label: 'Rejected', value: 152, color: 'var(--color-error)' },
        { label: 'Draft', value: 210, color: 'var(--color-text-muted)' }
    ];

    // const ACTIVITY = [
    //     { icon:'↑', bg:'var(--green-dim)',  cl:'var(--green)',  text:'<b>vexcraft</b> published Dark Souls Combat', time:'2h ago' },
    //     { icon:'✎', bg:'var(--accent-dim)', cl:'var(--accent)', text:'Admin updated HD Texture Pack metadata', time:'5h ago' },
    //     { icon:'◎', bg:'var(--amber-dim)',  cl:'var(--amber)',  text:'Physics Overhaul moved to <b>review</b>', time:'1d ago' },
    //     { icon:'×', bg:'var(--red-dim)',    cl:'var(--red)',    text:'Removed <b>Broken World Mod</b> (TOS)', time:'2d ago' },
    //     { icon:'↑', bg:'var(--green-dim)',  cl:'var(--green)',  text:'<b>i18ndev</b> published Locale Switcher', time:'4d ago' },
    // ]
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

    const handleClick = (id: string) => {
        closeModal(1);
        openModal("viewContent", {contentId: id});
    }

    const handleEditClick = (id: string) => {
        closeModal(1);
        // navigate(
        //     `${ROUTES.ADMIN.ROOT}/${ROUTES.ADMIN.MODS.EDIT.replace(':modId', mod.id)}`
        // );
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

    const handleCreateContent = () => {
        openModal("createContent", {
            resources: resourcesData?.items ?? [],
            useLocalMods: true
        });
    }
    console.log("contentsData: ", contentsData);
    return (
        <main className={styles.page}>
            <section className={styles.header}>
                <div className={styles.headerTitle}>
                    <h1>Contents Overview</h1>
                    <p>{contentsData?.meta?.total} contents · last updated just now</p>
                </div>
                <div className={styles.headerActions}>
                    <CustomButton onClick={handleCreateContent} className={`${styles.btn} ${styles.primary}`}>Create content</CustomButton>
                </div>
            </section>
            <KPIBlock kpiBlocks={kpiBlocks}/>
            <section className={styles.layout}>
                <DataTable
                    headers={['Content', 'Type', 'Price', 'Resource', 'Created']}
                    data={contentsData?.items ?? []}
                    viewAllTo={ROUTES.ADMIN.CONTENTS.ROOT.path}
                    title={'Recent contents'}
                    meta={'Sorted by createdAt desc'}
                    getRowKey={c => c.id}
                    renderRow={content => {
                        return (
                            <tr key={content.id}>
                                <td>
                                    <div className={styles.resCell}>
                                        <AvatarCircle avatar={content.images[0]} avatarSize={"45"}/>
                                        <div>
                                            <div className={styles.title}>{content.title}</div>
                                            {/*<div className={styles.subtitle}>{content.email}</div>*/}
                                        </div>
                                    </div>
                                </td>
                                <td>
                                    <Badge label={content.contentType} variant={content.contentType}/>
                                </td>
                                <td className={`${styles.mono}`}>
                                    <ProductPrice price={content.price}/>
                                </td>
                                <td className={`${styles.mono}`}>
                                    <span>{content?.resourceId?.name}</span>
                                </td>
                                <td className={`${styles.mono}`}>
                                    <span>{fmtDate(content.createdAt)}</span>
                                </td>
                                {/*<td>*/}
                                {/*    <div className={styles.table_actions}>*/}
                                {/*        <CustomButton className={styles.btn} onClick={() => handleOpenMore(content.id)}>*/}
                                {/*            <MoreIcon/>*/}
                                {/*        </CustomButton>*/}
                                {/*    </div>*/}
                                {/*</td>*/}
                            </tr>
                        )
                    }}

                    // pagination={<div className={styles.cardTail}>
                    //     {Array.from({length: pages}, (_, i) => i + 1).map((p) => (
                    //         <CustomButton
                    //             className={styles.btn}
                    //             key={p}
                    //             onClick={() => setPage(p)}
                    //             disabled={p === page}
                    //         >
                    //             {p}
                    //         </CustomButton>
                    //     ))}
                    // </div>}
                />
                <div className={styles.side}>
                    {/*<DonutChart*/}
                    {/*    title="Resource Distribution"*/}
                    {/*    totalLabel="Total"*/}
                    {/*    items={resourceDataStats}*/}
                    {/*/>*/}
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