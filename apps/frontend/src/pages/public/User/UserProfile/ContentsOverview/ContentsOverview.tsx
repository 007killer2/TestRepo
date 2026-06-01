import styles from "./ContentsOverview.module.scss";
import {useState} from "react";
import {useParams} from "react-router-dom";
import {EnumContentType} from "@repo/shared";
import {ModeOption, ModeToggle} from "@frontend/components/inputs/ModeToggle/ModeToggle";
import {useModal} from "@frontend/context/ModalContext/ModalContext";
import {useGetAllContentsQuery, useGetAllResourcesQuery} from "@frontend/api/API";
import {KPIItem} from "@frontend/types/types";

import { ContentsTableBlock } from "./ContentsTableBlock";
import {CustomButton, CustomInput, CustomSelect} from "@frontend/components/inputs";
import {KPIBlock} from "@frontend/components/ui";

// const arr = ['ALL', 'Free', 'Paid'];

const modes: ModeOption<number>[] = [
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

type ContentsOverviewProps = {}

export const ContentsOverview = ({}: ContentsOverviewProps) => {
    const [arrIndex, setArrIndex] = useState<number>(0);
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(5);
    const {userId} = useParams();

    const {openModal} = useModal();

    const {data: resourcesData} = useGetAllResourcesQuery({
        authorId: userId ?? ""
    });

    const {data: contentsData} = useGetAllContentsQuery({
        limit: limit,
        page: page,
        creatorId: userId ?? ""
    })

    const pages = resourcesData?.meta?.pages ?? 0;
    const kpiBlocks: KPIItem[] = [
        {label: "Total contents", value: contentsData?.meta?.total ?? 0, trend: {type: "none", value: "All time"}},
        {label: "Paid contents", value: 0, trend: {type: "none", value: "Monetized"}},
        {label: "Free contents", value: 0, trend: {type: "none", value: "Community"}},
        {label: "Avg Prices", value: 0, trend: {type: "down", value: "Across paid contents "}}
    ];


    const handleCreateContent = () => {
        openModal("createContent", {
            resources: resourcesData?.items ?? [],
            useLocalMods: true
        });
    }

    return (
        <section id="page-contents" className={styles.contentsOverview}>

            <section className={styles.overview_header}>
                <div className={styles.overview_title}>
                    <h1>Contents Overview</h1>
                    <p>Manage, analyze and maintain all your published contents</p>
                </div>
                <div className={styles.overview_actions}>
                    <CustomButton disabled className={styles.btn}>Import</CustomButton>
                    <CustomButton disabled className={styles.btn}>Bulk Edit</CustomButton>
                    <CustomButton onClick={handleCreateContent} className={`${styles.btn} ${styles.primary}`}>Create Content</CustomButton>
                </div>
            </section>

            <KPIBlock kpiBlocks={kpiBlocks} />

            <div className={styles.card}>
                <div className={styles.card_header}>
                    <div className={styles.card_title}>All Contents</div>
                    <div className={styles.filter_bar}>
                        <ModeToggle<number>
                            value={limit}
                            onChange={(val) => {
                                setLimit(val);
                                setPage(1);
                            }}
                            options={modes}
                        />

                        <CustomInput placeholder={'Search contents...'} name={"modsSearch"}/>

                        <CustomSelect
                            value={Object.values(EnumContentType)[arrIndex]}
                            onChange={(val) => {
                                console.log("val: ", val);
                                return setArrIndex(Number(val));
                            }}
                            options={Object.values(EnumContentType).map((el, index) => {
                                return {
                                    label: el,
                                    value: index.toString(),
                                    displayLabel: el
                                }
                            })}
                        />
                    </div>
                </div>

                <ContentsTableBlock contents={contentsData?.items ?? []}/>
                <div style={{display: "flex"}}>
                    {Array.from({length: pages}, (_, i) => i + 1).map((p) => (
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