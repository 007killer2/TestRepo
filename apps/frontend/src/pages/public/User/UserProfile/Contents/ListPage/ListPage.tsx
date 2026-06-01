import styles from "./ListPage.module.scss";
import React, {useState} from "react";
import {useModal, useProfilePermissions} from "@frontend/context";
import {useContentFilters, useTypedNavigate, useTypedParams} from "@frontend/hooks";
import {useAppSelector} from "@frontend/utils/customHooks";
import {useGetAllContentsQuery, useGetAllResourcesQuery} from "@frontend/api/API";
import {ROUTES} from "@frontend/routes/routes";
import {CustomButton, CustomInput, CustomSelect, ModeToggle} from "@frontend/components/inputs";
import {RowWrapper} from "@frontend/components/wrappers";
import {AvatarCircle, DataTable} from "@frontend/components/ui";
import {Badge} from "@frontend/components/badges";
import {ProductPrice} from "@frontend/components/resource";
import {fmtDate} from "@frontend/utils/timeUtils";
import {MoreIcon} from "@frontend/components/icons";
import {EnumContentType} from "@repo/shared";

const arr = ['All', 'User', 'Author', 'Admin'];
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

const ordersOptions = [
    {
        value: { field: 'name', order: 'asc' },
        label: 'Name A to Z',
    },
    {
        value: { field: 'name', order: 'desc' },
        label: 'Name Z to A',
    },
    {
        value: { field: 'modsCount', order: 'asc' },
        label: 'Resources Low → High',
    },
    {
        value: { field: 'modsCount', order: 'desc' },
        label: 'Resources High → Low',
    },
];



export const ListPage = () => {
    const {userId} = useTypedParams(ROUTES.PROFILE.CONTENTS.ROOT)
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(5);

    const {openModal, closeModal} = useModal();
    const navigate = useTypedNavigate();
    const perms = useProfilePermissions();
    const {userData} = useAppSelector((state) => state.authReducer);


    const { filters, setFilter, setFilters } = useContentFilters();
    const [form, setForm] = useState({
        search:         filters.search,
        type:           filters.type,
        orderBy:        filters.orderBy
    })

    const setField = <K extends keyof typeof form>(key: K, value: typeof form[K]) => {
        setForm(prev => {
            return { ...prev, [key]: value };
        })
    }

    const { data: contentsData } = useGetAllContentsQuery({
        type:           filters.type           ?? undefined,
        search:         filters.search         || undefined,
        orderBy:        filters.orderBy        ?? undefined,
        page:           filters.page,
        limit:          limit,
        creatorId: userId ?? ""
    });

    const {data: resourcesData} = useGetAllResourcesQuery({
        authorId: userId ?? ""
    });


    const pages = contentsData?.meta?.pages ?? 0;

    const handleApply = () => {
        setFilters({ ...form, page: 1 });
    }

    const handleReset = () => {
        const defaults = { search: '', type: EnumContentType.ITEM, limit: 20, orderBy: 'default' }
        setForm(defaults);
        setFilters(defaults);
    }

    const handleClickCreateModal = () => {
        openModal(
            "createContent", {
                resources: resourcesData?.items ?? [],
                useLocalMods: true
            }
        );
    }

    const handleClick = (id: string) => {
        closeModal(1);
        openModal("viewContent", {contentId: id});
    }

    const handleEditClick = (id: string) => {
        closeModal(1);
        navigate(ROUTES.PROFILE.CONTENTS.EDIT, {contentId: id, userId: userData.id}, {state: {from: location.pathname}});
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
    return (
        <main className={styles.page}>
            <section className={styles.header}>
                <div className={styles.headerTitle}>
                    <h1>Contents list</h1>
                    <p>{contentsData?.meta?.total} contents · last updated just now</p>
                </div>
                {perms.isOwner && (
                    <div className={styles.headerActions}>
                        <CustomButton onClick={handleClickCreateModal} className={`${styles.btn} ${styles.primary}`}>Create content</CustomButton>
                    </div>
                )}
            </section>
            <section className={styles.toolbar} aria-label="filters">
                <div className={styles.toolbarRow}>

                    <div className={`${styles.field} ${styles.fieldGrow}`}>
                        <label className={styles.fieldLabel} htmlFor="search">Search</label>
                        <CustomInput withSpan={false} name={"search"} placeholder={'name or slug'} value={form.search}
                                     onChange={v => setField('search', v)}/>
                    </div>

                    <div className={styles.divider}></div>

                    <div className={styles.field}>
                        <label className={styles.fieldLabel} htmlFor="type">Тип ресурса</label>
                        <CustomSelect
                            value={form.type}
                            onChange={v => {
                                return setField('type', v as EnumContentType);
                            }}
                            options={['all', ...Object.values(EnumContentType)].map(el => ({
                                label: el,
                                value: el,
                                displayLabel: el
                            }))}
                        />
                    </div>

                    <div className={styles.divider}></div>


                    <div className={styles.field}>
                        <label className={styles.fieldLabel}>Per page</label>
                        <ModeToggle<number>
                            // className={styles.limit_group}
                            value={limit}
                            onChange={(val) => {
                                setLimit(val);
                                setFilter("page", 1);
                            }}
                            options={modes}
                        />
                    </div>


                    <div className={`${styles.field} ${styles.fieldGrow}`}>
                        <label className={styles.fieldLabel}>Order by</label>
                        <CustomSelect
                            value={form.orderBy}
                            onChange={v => setField('orderBy', String(v))}
                            options={Object.values(ordersOptions).map(el => ({
                                label: el.label,
                                value: `${el.value.field}_${el.value.order}`,
                                displayLabel: el.label
                            }))}
                        />
                    </div>


                    <div className={styles.toolbarActions}>
                        <CustomButton onClick={handleReset}>Reset</CustomButton>
                        <CustomButton onClick={handleApply} buttonType="primary">Apply</CustomButton>
                    </div>

                </div>

            </section>
            <section className={styles.modsList}>
                <DataTable
                    headers={['Content', 'Resource', 'Type', 'Price', 'Created', 'Actions']}
                    data={contentsData?.items ?? []}
                    getRowKey={c => c.id}
                    renderRow={content => {
                        return (
                            <tr key={content.id}>
                                <td>
                                    <div className={styles.resCell}>
                                        <AvatarCircle avatar={content.images[0]} avatarSize={"45"}/>
                                        <div>
                                            <div className={styles.title}>{content.title}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className={styles.mono}>
                                    <span>{content.resourceId?.slug}</span>
                                </td>
                                <td>
                                    <Badge label={content.contentType} variant={content.contentType}/>
                                </td>
                                <td className={`${styles.mono}`}>
                                    <ProductPrice price={content.price}/>
                                </td>
                                <td className={`${styles.mono}`}>
                                    <span>{fmtDate(content.createdAt)}</span>
                                </td>
                                <td>
                                    <div className={styles.table_actions}>
                                        <CustomButton className={styles.btn} onClick={() => handleOpenMore(content.id)}>
                                            <MoreIcon/>
                                        </CustomButton>
                                    </div>
                                </td>
                            </tr>
                        )
                    }}

                    pagination={pages > 1 && (
                        <div className={styles.cardTail}>
                            {Array.from({length: pages}, (_, i) => i + 1).map((p) => (
                                // <CustomButton
                                //     className={styles.btn}
                                //     key={p}
                                //     onClick={() => setPage(p)}
                                //     disabled={p === page}
                                // >
                                //     {p}
                                // </CustomButton>
                                <CustomButton
                                    className={styles.btn}
                                    key={p}
                                    onClick={() => setFilter("page", p)}
                                    // onClick={() => setPage(p)}
                                    disabled={p === filters.page}
                                >
                                    {p}
                                </CustomButton>
                            ))}
                        </div>
                    )}
                />

            </section>
        </main>
    );
};