import styles from "./Dashboard.module.scss";
import {
    useGetAllContentsQuery,
    useGetAllResourcesQuery,
    useGetAllUsersQuery,
    useGetResourcesStatsQuery
} from "@frontend/api/API";
import {KPIItem} from "@frontend/types/types";
import { DashboardStatsList } from "./DashboardStatsList";
import {DonutChart, KPIBlock, StatusBarCard} from "@frontend/components/ui";
import {AvatarCircle} from "@frontend/components/ui";
import {getFormattedData} from "@frontend/utils/utils";
import {Badge} from "@frontend/components/badges";

import {useState} from "react";
import {EnumResourceType} from "@repo/shared";
import {useModal} from "@frontend/context";
import {
    ActivityBlock,
    ActivityItem
} from "@frontend/pages/public/User/UserProfile/Overview/ProfileStats/ActivityBlock/ActivityBlock";
import {ModsBlock} from "@frontend/pages/public/User/UserProfile/Overview/ProfileStats/ModsBlock";
import {Link} from "react-router-dom";
import {ROUTES} from "@frontend/routes/routes";
import {AttentionWidget, LineChartWidget} from "@frontend/components/widgets";


export type StatItem = {
    title: string;          // Заголовок карточки
    elementsCount: number;  // Кол-во элементов
    isSuccess: boolean;     // Статус успешности запроса
    isError: boolean;      // Если есть ошибка
    error?: any;            // Объект ошибки
};

export const getTimeAgo = (date: string): string => {
    if (!date) {
        return "";
    }

    const dateObj = new Date(date);
    const currentDate = new Date();
    const diff = currentDate.getTime() - dateObj.getTime();
    const seconds = diff / 1000;
    const minutes = seconds / 60;
    const hours = minutes / 60;

    if (seconds < 2) {
        return "Just now";
    } else if (minutes < 1) {
        return `${Math.floor(seconds)} seconds ago`;
    } else if (minutes < 60) {
        return `${Math.floor(minutes)} minutes ago`;
    } else if (hours < 1) {
        return `${Math.floor(minutes)} minutes ago`;
    } else if (hours < 24) {
        return `${Math.floor(hours)} hours ago`;
    } else {
        return `${Math.floor(hours / 24)} days ago`;
    }

}

export const Dashboard = () => {

    //TODO: Done
    const {data: authorsData} = useGetAllUsersQuery({
        limit: 30,
        page: 1,

        // populated: false,
        // fields: getFields(FIELDS.authorBase, ['createdAt', 'updatedAt']),//['id', 'username', 'role', 'avatar', 'createdAt', 'updatedAt']
    });

    //TODO: Done
    const {data: resourcesData} = useGetAllResourcesQuery({
        limit: 5,
        page: 1,

        // populated: false,
        // fields: getFields(FIELDS.modWithMeta, ["contents"])//['id', 'modId', 'modName', 'images', 'versions', 'createdAt', 'updatedAt']
    });

    //TODO: Done
    const {data: contentsData} = useGetAllContentsQuery({
        limit: 5,
        page: 1
        // fields: getFields(FIELDS.contentWithMeta)//['id', 'title', 'contentType', 'modId', 'images', 'createdAt', 'updatedAt']
    });

    const [currentType, setCurrentType] = useState<EnumResourceType>(
        EnumResourceType.MOD
    );
    const [limit, setLimit] = useState(5);
    const {data: resourceData} = useGetAllResourcesQuery({
        type: currentType
    });

    const options = Object.values(EnumResourceType).map((el) => ({
        label: el,
        value: el
    }));

    const {data: statsData} = useGetResourcesStatsQuery({
        type: currentType
    });

    const pages = resourceData?.meta?.pages ?? 0;

    const {openModal} = useModal();

    const [arrIndex, setArrIndex] = useState<number>(0);

    // const kpiBlocks: KPIItem[] = [
    //     {label: `Total ${currentType}`, value: resourceData?.meta?.total ?? 0, trend: {type: "none", value: "All time"}},
    //     {label: `Paid ${currentType}`, value: statsData?.paid ?? 0, trend: {type: "none", value: "Monetized"}},
    //     {label: `Free ${currentType}`, value: statsData?.free ?? 0, trend: {type: "none", value: "Community"}},
    //     {label: "Avg Prices", value: statsData?.avgPrice ?? 0, trend: {type: "down", value: "Across paid mods"}},
    // ]
    const kpiBlocks: KPIItem[] = [
        {label: `Total Users`, value: authorsData?.meta?.total ?? 0, trend: {type: "none", value: "All time"}},
        {label: `Total Resources`, value: resourceData?.meta?.total ?? 0, trend: {type: "none", value: "Monetized"}},
        {label: `Total Contents`, value: contentsData?.meta?.total ?? 0, trend: {type: "none", value: "across all resources"}},
        {label: "Avg Prices", value: statsData?.avgPrice ?? 0, trend: {type: "down", value: "Across paid mods"}},
    ]

    const freeCount = kpiBlocks[2].value;
    const paidCount = kpiBlocks[1].value;
    // const totalCount = freeCount + paidCount;


    const resourceDataStats = [
        { label: 'Free', value: freeCount, color: 'var(--color-success)' },
        { label: 'Paid', value: paidCount, color: 'var(--color-warning)' },
        // { label: 'Pro', value: 120, color: 'var(--color-primary)' },
        // { label: 'Removed', value: 45, color: 'var(--color-error)' }
    ];

    const usersDataStats = [
        { label: 'Users', value: 15, color: 'var(--color-success)' },
        { label: 'Authors', value: 5, color: 'var(--color-warning)' },
        { label: 'Admins', value: 1, color: 'var(--color-error)' },
        // { label: 'Pro', value: 120, color: 'var(--color-primary)' },
        // { label: 'Removed', value: 45, color: 'var(--color-error)' }
    ];

    const statusData = [
        { label: 'Active', value: 842, color: 'var(--color-success)' },
        { label: 'Pending', value: 156, color: 'var(--color-warning)' },
        { label: 'Rejected', value: 152, color: 'var(--color-error)' },
        { label: 'Draft', value: 210, color: 'var(--color-text-muted)' }
    ];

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

    console.log("resourceData: ", resourceData);
    return (
        <section className={styles.page}>
            <div className={styles.header}>
                <div className={styles.headerLeft}>
                    <h4>Dashboard</h4>
                    {/*<p id="pageDesc">1 284 resources · last updated just now</p>*/}
                </div>
                {/*<div className={styles.headerRight}>*/}
                {/*    <button className={`${styles.btn} ${styles.btnAccent}`}>+ Add resource</button>*/}
                {/*</div>*/}
            </div>

            <KPIBlock kpiBlocks={kpiBlocks}/>

            <div className={styles.layout}>
                <LineChartWidget
                    title="New users"
                    meta="last 7 days"
                    height={30}
                    weight={0.9}
                    labels={['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']}
                    datasets={[
                        {
                            label: 'Users',
                            values: [0, 0, 3, 4, 5, 0, 0, 2, 4, 3, 0, 0],
                            color: 'var(--color-primary)',
                        },
                    ]}
                />

                <div className={styles.side}>
                    <DonutChart
                        title="Resource Distribution"
                        totalLabel="Total"
                        items={resourceDataStats}
                    />
                </div>
            </div>

            <div className={styles.layout}>

                {/*<ModsBlock resources={resourceData?.items ?? []} resType={currentType}/>*/}

                {/*<ResourceTable resources={resourceData?.items ?? []} resType={currentType}/>*/}

                <div className={styles.card}>
                    <div className={styles.cardHead}>
                        <div>
                            <div className={styles.cardTitle} id="tableTitle">Recent users</div>
                        </div>
                        <Link className={styles.linkSm} to={ROUTES.ADMIN.USERS.ROOT.path}>
                            View all →
                        </Link>
                    </div>
                    <div style={{width: '100%', overflowX: 'auto'}}>
                        <div>
                            {authorsData && authorsData.items && authorsData.items.length > 0 ? (
                                authorsData.items.map((item) => {
                                    return (
                                        <div className={styles.list_item}>

                                            <div className={styles.list_left}>
                                                <AvatarCircle avatar={item.avatar}/>
                                                <div className={styles.list_meta}>
                                                    <span className={styles.list_name}>{item.username}</span>
                                                    <span
                                                        className={styles.list_sub}>{!item.email || item.email === "" ? "Unknown" : item.email}</span>
                                                </div>
                                            </div>

                                            <div className={styles.list_right}>
                                                <Badge label={item.role} variant={item.role}/>
                                                <span className={styles.list_sub}>{getTimeAgo(item.updatedAt)}</span>
                                            </div>

                                        </div>
                                    )
                                })
                            ) : (
                                <div>
                                    <div>
                                        <div className={styles.emptyState}>
                                            <h3>No authors</h3>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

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

                    <AttentionWidget/>

                    <ActivityBlock title={"Activity feed"} activityList={ACTIVITY}/>
                </div>
            </div>

            {/*<div className={styles.layout}>*/}

            {/*    /!*<UsersBlock resources={authorsData?.items ?? []}/>*!/*/}

            {/*</div>*/}

            {/*<div className={styles.layout}>*/}

            {/*    <ModsBlock resources={resourceData?.items ?? []} resType={currentType}/>*/}

            {/*    <div className={styles.side}>*/}
            {/*        <DonutChart*/}
            {/*            title="Resource Distribution"*/}
            {/*            totalLabel="Total"*/}
            {/*            items={resourceDataStats}*/}
            {/*        />*/}
            {/*        <StatusBarCard*/}
            {/*            title="Resource status"*/}
            {/*            subtitle="by resourceStatus"*/}
            {/*            items={statusData}*/}
            {/*        />*/}

            {/*        <ActivityBlock activityList={ACTIVITY}/>*/}
            {/*    </div>*/}
            {/*</div>*/}
        </section>
    );
};