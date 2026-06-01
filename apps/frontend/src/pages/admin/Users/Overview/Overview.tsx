import styles from "./Overview.module.scss";
import {AvatarCircle, DataTable, DonutChart, KPIBlock, Loader} from "@frontend/components/ui";
import {ActivityBlock} from "@frontend/pages/public/User/UserProfile/Overview/ProfileStats/ActivityBlock";
import {useGetAllUsersQuery, useGetUsersStatsQuery} from "@frontend/api/API";
import {KPIItem} from "@frontend/types/types";
import {ActivityItem} from "@frontend/pages/public/User/UserProfile/Overview/ProfileStats/ActivityBlock/ActivityBlock";
import {Badge} from "@frontend/components/badges";
import {CustomButton} from "@frontend/components/inputs";
import {MoreIcon} from "@frontend/components/icons";
import {useModal} from "@frontend/context";
import {ROUTES} from "@frontend/routes/routes";
import {useTypedNavigate} from "@frontend/hooks";

function fmtDate(iso: string) {
    const d = new Date(iso)
    return d.toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' })
}


export const Overview = () => {

    const {openModal, closeModal} = useModal()
    const navigate = useTypedNavigate();
    //TODO: Done
    const {data: usersData, error, isLoading} = useGetAllUsersQuery({
        limit: 5,
    });

    const {data: statsData} = useGetUsersStatsQuery({
    });


    const kpiBlocks: KPIItem[] = [
        {label: `Total Users`, value: statsData?.total ?? 0, trend: {type: "none", value: "All time"}},
        {label: `Total Users`, value: statsData?.users ?? 0, trend: {type: "none", value: "All time"}},
        {label: `Total Authors`, value: statsData?.authors ?? 0, trend: {type: "none", value: "All time"}},
        {label: `Total Admins`, value: statsData?.admins ?? 0, trend: {type: "none", value: "All time"}},
    ]


    const usersDataStats = [
        { label: 'Users', value: statsData?.users ?? 0, color: 'var(--color-primary)' },
        { label: 'Authors', value: statsData?.authors ?? 0, color: 'var(--color-warning)' },
        { label: 'Admins', value: statsData?.admins ?? 0, color: 'var(--color-prime)' },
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

    const handleClick = (id: string) => {
        closeModal(1);
        openModal("viewUser", {userId: id});
    }

    const handleEditClick = (id: string) => {
        closeModal(1);
        navigate(ROUTES.ADMIN.USERS.EDIT, {userId: id});
    }

    const handleOpenActions = (id: string) => {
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

    const handleCreateUser = () => {
        openModal(
            "createUser", {},
        )
    }

    if (!usersData) return <Loader />;

    return (
        <main className={styles.page}>

            <section className={styles.header}>
                <div className={styles.headerTitle}>
                    <h1>Users Overview</h1>
                    <p>{usersData?.meta?.total} users · last updated just now</p>
                </div>
                <div className={styles.headerActions}>
                    <CustomButton onClick={handleCreateUser} className={`${styles.btn} ${styles.primary}`}>Create user</CustomButton>
                </div>
            </section>

            <KPIBlock kpiBlocks={kpiBlocks}/>
            <section className={styles.layout}>
                <DataTable
                    headers={['User', 'Role', 'Created', 'Resources']}
                    data={usersData?.items ?? []}
                    viewAllTo={ROUTES.ADMIN.USERS.ROOT.path}
                    getRowKey={c => c.id}
                    title={'Recent users'}
                    meta={'Sorted by createdAt desc'}
                    renderRow={entity => {
                        return (
                            <tr key={entity.id}>
                                <td>
                                    <div className={styles.resCell}>
                                        <AvatarCircle avatar={entity.avatar} avatarSize={"45"}/>
                                        <div>
                                            <div className={styles.title}>{entity.username}</div>
                                            <div className={styles.subTitle}>{entity.email}</div>
                                        </div>
                                    </div>
                                </td>
                                <td>
                                    <Badge label={entity.role} variant={entity.role}/>
                                </td>
                                <td className={`${styles.mono}`}>
                                    <span>{fmtDate(entity.createdAt)}</span>
                                </td>
                                <td className={styles.mono}>
                                    <span>{entity.modsCount}</span>
                                </td>
                                {/*<td>*/}
                                {/*    <div className={styles.tableActions}>*/}
                                {/*        <CustomButton className={styles.btn}*/}
                                {/*                      onClick={() => handleOpenActions(entity.id)}>*/}
                                {/*            <MoreIcon/>*/}
                                {/*        </CustomButton>*/}
                                {/*    </div>*/}
                                {/*</td>*/}
                            </tr>
                        )
                    }}
                />

                <div className={styles.side}>
                    <DonutChart
                        title="Resource Distribution"
                        totalLabel="Total"
                        items={usersDataStats}
                    />
                    {/*<StatusBarCard*/}
                    {/*    title="Resource status"*/}
                    {/*    subtitle="by resourceStatus"*/}
                    {/*    items={statusData}*/}
                    {/*/>*/}

                    <ActivityBlock title={"Recent Activity"} activityList={ACTIVITY}/>
                </div>
            </section>
        </main>
    );
};