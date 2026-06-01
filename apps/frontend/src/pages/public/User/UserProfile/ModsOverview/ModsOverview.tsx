import styles from "./ModsOverview.module.scss";
import {useParams} from "react-router-dom";
import {useState} from "react";
import { ModsTableBlock } from "./ModsTableBlock";
import {useGetAllResourcesQuery, useGetResourcesStatsQuery} from "@frontend/api/API";
import {useModal} from "@frontend/context";
import {KPIItem} from "@frontend/types/types";
import {CustomButton, CustomInput, CustomSelect, ModeToggle} from "@frontend/components/inputs";
import {KPIBlock} from "@frontend/components/ui";


type ModsOverviewProps = {}

const arr = ['ALL', 'Free', 'Paid'];

const modes = [
    {
        value: 5,
        label: '5',
        // icon: <LayoutIcon />,
        title: 'Отобразить 5 элементов',
    },
    {
        value: 10,
        label: '10',
        // icon: <CodeIcon />,
        title: 'Отобразить 10 элементов',
    },
    {
        value: 30,
        label: '30',
        // icon: <CodeIcon />,
        title: 'Отобразить 30 элементов',
    },
];

export const ModsOverview = ({}: ModsOverviewProps) => {
    const {userId} = useParams();
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(5);
    const {data: resourceData} = useGetAllResourcesQuery({
        page: page,
        limit: limit,
        type: "mod",
        authorId: userId
        // userId: userId ?? "",
        // fields: getFields(FIELDS.modBase, ['versions', 'price', 'contents', 'updatedAt', 'createdAt'])
    });

    const {data: statsData} = useGetResourcesStatsQuery({
        type: "mod"
    });

    const pages = resourceData?.meta?.pages ?? 0;

    const {openModal} = useModal();

    const [arrIndex, setArrIndex] = useState<number>(0);

    const kpiBlocks: KPIItem[] = [
        {label: "Total Mods", value: resourceData?.meta?.total ?? 0, trend: {type: "none", value: "All time"}},
        {label: "Paid Mods", value: statsData?.paid ?? 0, trend: {type: "none", value: "Monetized"}},
        {label: "Free Mods", value: statsData?.free ?? 0, trend: {type: "none", value: "Community"}},
        {label: "Avg Prices", value: statsData?.avgPrice ?? 0, trend: {type: "down", value: "Across paid mods"}}
    ]

    const handleCreateMod = () => {
        openModal("createResource", {
            userId: userId ?? ""
        });
    }

    console.log("resourceData: ", resourceData);

    return (
        <section id="page-mods" className={styles.modsOverview}>

            <section className={styles.overview_header}>
                <div className={styles.overview_title}>
                    <h1>Mods Overview</h1>
                    <p>Manage, analyze and maintain all your published mods</p>
                </div>
                <div className={styles.overview_actions}>
                    <CustomButton disabled className={styles.btn}>Import</CustomButton>
                    <CustomButton disabled className={styles.btn}>Bulk Edit</CustomButton>
                    <CustomButton onClick={handleCreateMod} className={`${styles.btn} ${styles.primary}`}>Create Mod</CustomButton>
                </div>
            </section>

            <KPIBlock kpiBlocks={kpiBlocks} />

            <div className={styles.card}>
                <div className={styles.card_header}>
                    <div className={styles.card_title}>All Resources ({resourceData?.meta?.total})</div>
                    <div className={styles.filter_bar}>

                        <ModeToggle<number>
                            value={limit}
                            onChange={(val) => {
                                setLimit(val);
                                setPage(1);
                            }}
                            options={modes}
                        />

                        <CustomInput placeholder={'Search mods...'} name={"modsSearch"}/>

                        <CustomSelect
                            value={arr[arrIndex]}
                            onChange={(val) => {
                                console.log("val: ", val);
                                return setArrIndex(Number(val));
                            }}
                            options={arr.map((el, index) => {
                                return {
                                    label: el,
                                    value: index.toString(),
                                    displayLabel: el
                                }
                            })}
                            />
                    </div>
                </div>

                {resourceData && <ModsTableBlock resources={resourceData.items} rowsArray={['Mod', "Type", 'Status', "Dev Status", 'Price', 'Contents', "Updated", 'Actions']}/>}
                <div style={{display: "flex"}}>
                    {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
                        <CustomButton
                            key={p}
                            onClick={() => setPage(p)}
                            disabled={p === page}
                        >
                            {p}
                        </CustomButton>
                    ))}
                </div>
            </div>

        </section>
    );
};