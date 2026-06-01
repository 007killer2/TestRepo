import styles from "./ListPage.module.scss";
import React, {useState} from "react";
import {useResourceFilters, useTypedNavigate, useTypedParams} from "@frontend/hooks";
import {useGetAllResourcesQuery} from "@frontend/api/API";
import {useModal, useProfilePermissions} from "@frontend/context";
import {useLocation} from "react-router-dom";
import {
    EnumModLoader,
    EnumEntityStatus,
    EnumResourceType,
    EnumServerCore,
    ModResource,
    PluginResource
} from "@repo/shared";
import {ROUTES} from "@frontend/routes/routes";
import {CustomButton, CustomInput, CustomSelect, ModeToggle} from "@frontend/components/inputs";
import {AvatarCircle, DataTable, Loader} from "@frontend/components/ui";
import {ProductPrice} from "@frontend/components/resource";
import {Badge} from "@frontend/components/badges";
import {isBadgeVariant} from "@frontend/components/badges/Badge/badge.config";
import {fmtDate} from "@frontend/utils/timeUtils";
import {MoreIcon} from "@frontend/components/icons";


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
        value: { field: 'price', order: 'asc' },
        label: 'Price Low → High',
    },
    {
        value: { field: 'price', order: 'desc' },
        label: 'Price High → Low',
    },
    {
        value: { field: 'contents', order: 'asc' },
        label: 'Contents Low → High',
    },
    {
        value: { field: 'contents', order: 'desc' },
        label: 'Contents High → Low',
    },
];

const MOD_HEADS = ['Resource', 'Price', 'Status', 'Dev status', 'Loaders', 'MC versions', 'Created', 'Authors', 'Actions']
const PLUGIN_HEADS = ['Resource', 'Price', 'Status', 'Dev status', 'Server core', 'Created', 'Authors', 'Actions']

export const ListPage = () => {
    const {userId} = useTypedParams(ROUTES.PROFILE.RESOURCES.ROOT)
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(5);
    const { filters, setFilter, setFilters } = useResourceFilters();
    const [form, setForm] = useState({
        search:         filters.search,
        type:           filters.type,
        resourceStatus: filters.resourceStatus,
        modLoader:      filters.modLoader,
        serverCore:     filters.serverCore,
        javaVersion:    filters.javaVersion,
        orderBy:        filters.orderBy
    });
    const perms = useProfilePermissions();

    const setField = <K extends keyof typeof form>(key: K, value: typeof form[K]) => {
        setForm(prev => {
            return { ...prev, [key]: value };
        })
    }

    const { data: resourcesData } = useGetAllResourcesQuery({
        type:           filters.type           ?? undefined,
        resourceStatus: filters.resourceStatus ?? undefined,
        javaVersion:    filters.javaVersion    ?? undefined,
        serverCore:     filters.serverCore     ?? undefined,
        modLoader:      filters.modLoader      ?? undefined,
        search:         filters.search         || undefined,
        orderBy:        filters.orderBy        ?? undefined,
        page:           filters.page,
        limit:          limit,
        authorId: userId ?? ""
    })

    const {openModal, closeModal} = useModal();
    const navigate = useTypedNavigate();
    const location = useLocation();
    const handleApply = () => {
        setFilters({ ...form, page: 1 })
    }

    const handleReset = () => {
        const defaults = { search: '', type: EnumResourceType.MOD, resourceStatus: null,
            modLoader: null, serverCore: null, javaVersion: null, limit: 20, orderBy: 'default' }
        setForm(defaults)
        setFilters(defaults)
    }

    const pages = resourcesData?.meta?.pages ?? 0;

    const handleClickCreateModal = () => {
        openModal(
            "createResource", {userId: ""}
        )
    }

    const handleClick = (id: string) => {
        closeModal(1);
        openModal("viewResource", {resourceId: id});
    }

    const handleEditClick = (id: string) => {
        closeModal(1);
        navigate(ROUTES.PROFILE.RESOURCES.EDIT, {resourceId: id, userId: userId}, {state: {from: location.pathname}});
    }
    const handleOpenMore = (id: string) => {
        openModal("otherModal", {
            title: "Other",
            size: "sm",
            content: (
                <div className={styles.otherModal}>
                    <CustomButton onClick={() => handleClick(id)} className={styles.btn}>View</CustomButton>

                    {perms.isOwner && (
                        <div>
                            <CustomButton onClick={() => handleEditClick(id)} className={styles.btn}>Edit</CustomButton>

                            <CustomButton disabled className={styles.btn}>Stats</CustomButton>
                        </div>
                    )}

                </div>
            )
        });
    }

    const renderPagination = () => {
        if (pages > 1) {
            return (
                <div className={styles.cardTail}>
                    {Array.from({length: pages}, (_, i) => i + 1).map((p) => (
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
            );
        }

        return null;
    }

    const renderTable = (type: EnumResourceType) => {
        switch (type) {
            case EnumResourceType.MOD:
                return (
                    <DataTable<ModResource>
                        headers={MOD_HEADS}
                        data={(resourcesData?.items ?? []).filter((r): r is ModResource => r.type === "mod")}
                        getRowKey={c => c.id}
                        renderRow={res => {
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

                                    <td>
                                        <div className={styles.table_actions}>
                                            <CustomButton className={styles.btn}
                                                          onClick={() => handleOpenMore(res.id)}>
                                                <MoreIcon/>
                                            </CustomButton>
                                        </div>
                                    </td>

                                </tr>
                            )
                        }}

                        pagination={renderPagination()}
                    />
                );
            case EnumResourceType.PLUGIN:
                return (
                    <DataTable<PluginResource>
                        headers={PLUGIN_HEADS}
                        data={(resourcesData?.items ?? []).filter((r): r is PluginResource => r.type === "plugin")}
                        getRowKey={c => c.id}
                        renderRow={res => {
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
                                        {res.serverCore && res.serverCore.length > 0 && (
                                            res.serverCore.slice(0, 2).map((el) => {
                                                return <Badge key={el} label={el} variant={el}/>
                                            })
                                        )}
                                    </td>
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
                                    <td className={styles.mono}>
                                        <span>{res.authorsCount}</span>
                                    </td>

                                    <td>
                                        <div className={styles.table_actions}>
                                            <CustomButton className={styles.btn}
                                                          onClick={() => handleOpenMore(res.id)}>
                                                <MoreIcon/>
                                            </CustomButton>
                                        </div>
                                    </td>

                                </tr>
                            )
                        }}

                        pagination={renderPagination()}
                    />
                )
        }
    }

    return (
        <main className={styles.page}>
            <section className={styles.header}>
                <div className={styles.headerTitle}>
                    <h1>Resources list</h1>
                    <p>{resourcesData?.meta?.total} resources · last updated just now</p>
                </div>
                {perms.isOwner && (
                    <div className={styles.headerActions}>
                        <CustomButton onClick={handleClickCreateModal} className={`${styles.btn} ${styles.primary}`}>Create resource</CustomButton>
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
                                return setField('type', v as EnumResourceType);
                            }}
                            options={Object.values(EnumResourceType).map(el => ({
                                label: el,
                                value: el,
                                displayLabel: el
                            }))}
                        />
                    </div>

                    <div className={styles.field}>
                        <label className={styles.fieldLabel} htmlFor="resourceStatus">Статус ресурса</label>
                        <CustomSelect
                            value={form.resourceStatus}
                            onChange={v => setField('resourceStatus', v as EnumEntityStatus)}
                            options={Object.values(EnumEntityStatus).map(el => ({
                                label: el,
                                value: el,
                                displayLabel: el
                            }))}
                        />
                    </div>

                    {form.type === "mod" && (
                        <div className={styles.field}>
                            <label className={styles.fieldLabel} htmlFor="modLoader">Загрузчик модов</label>
                            <CustomSelect
                                value={form.modLoader}
                                onChange={v => setField('modLoader', v as EnumModLoader)}
                                options={[...Object.values(EnumModLoader), 'all'].map(el => ({
                                    label: el,
                                    value: el,
                                    displayLabel: el
                                }))}
                            />
                        </div>
                    )}
                    {form.type === "plugin" && (
                        <div className={styles.field}>
                            <label className={styles.fieldLabel} htmlFor="serverCore">Ядро сервера</label>
                            <CustomSelect
                                value={form.serverCore}
                                onChange={v => setField('serverCore', v as EnumServerCore)}
                                options={[...Object.values(EnumServerCore), 'all'].map(el => ({
                                    label: el,
                                    value: el,
                                    displayLabel: el
                                }))}
                            />
                        </div>
                    )}

                    <div className={styles.field} id="javaField">
                        <label className={styles.fieldLabel} htmlFor="java">Java</label>
                        <CustomInput withSpan={false} name={"javaVersion"} type="number" value={form.javaVersion ?? -1}
                                     onChange={v => setField('javaVersion', v)}/>
                    </div>

                    <div className={styles.divider}></div>


                    <div className={styles.field}>
                        <label className={styles.fieldLabel}>Per page</label>
                        <ModeToggle<number>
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

            <section className={styles.tableSection}>
                {resourcesData?.items ? (
                    renderTable(form.type)
                ) : (
                    <Loader/>
                )}
            </section>
        </main>
    )
};