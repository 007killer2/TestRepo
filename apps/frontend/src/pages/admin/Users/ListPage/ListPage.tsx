// noinspection Annotator

import styles from "./ListPage.module.scss";
import React, {useState} from "react";
import {useModal} from "@frontend/context";
import {useTypedNavigate, useUserFilters} from "@frontend/hooks";
import {useAppSelector} from "@frontend/utils/customHooks";
import {useGetAllUsersQuery} from "@frontend/api/API";
import {
    EnumUserRole,
} from "@repo/shared";
import {ROUTES} from "@frontend/routes/routes";
import {CustomButton, CustomInput, CustomSelect, ModeToggle} from "@frontend/components/inputs";
import {AvatarCircle, DataTable} from "@frontend/components/ui";
import {Badge} from "@frontend/components/badges";
import {MoreIcon} from "@frontend/components/icons";
import {fmtDate} from "@frontend/utils/timeUtils";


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
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(5);

    const {openModal, closeModal} = useModal();
    const navigate = useTypedNavigate();
    const {userData} = useAppSelector((state) => state.authReducer);
    const { filters, setFilter, setFilters } = useUserFilters();
    const [form, setForm] = useState({
        search:         filters.search,
        role:           filters.role,
        orderBy:        filters.orderBy
    })

    const setField = <K extends keyof typeof form>(key: K, value: typeof form[K]) => {
        setForm(prev => {
            return { ...prev, [key]: value };
        })
    }

    const { data: usersData } = useGetAllUsersQuery({
        role:           filters.role           ?? undefined,
        search:         filters.search         || undefined,
        orderBy:        filters.orderBy        ?? undefined,
        page:           filters.page,
        limit:          limit,
    })

    const pages = usersData?.meta?.pages ?? 0;


    const handleApply = () => {
        setFilters({ ...form, page: 1 })
    }

    const handleReset = () => {
        const defaults = { search: '', role: EnumUserRole.USER, limit: 20, orderBy: 'default' }
        setForm(defaults)
        setFilters(defaults)
    }


    const handleClick = (id: string) => {
        closeModal(1);
        openModal("viewUser", {userId: id});
    }

    const handleEditClick = (id: string) => {
        closeModal(1);
        navigate(ROUTES.ADMIN.USERS.EDIT, {userId: id});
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

    const handleCreateUser = () => {
        openModal(
            "createUser", {},
        )
    }

    return (
        <main className={styles.page}>
            <section className={styles.header}>
                <div className={styles.headerTitle}>
                    <h1>Users list</h1>
                    <p>{usersData?.meta?.total} users · last updated just now</p>
                </div>
                <div className={styles.headerActions}>
                    <CustomButton onClick={handleCreateUser} className={`${styles.btn} ${styles.primary}`}>Create user</CustomButton>
                </div>
            </section>
            <section className={styles.toolbar} aria-label="filters">
                <div className={styles.toolbarRow}>

                    <div className={`${styles.field} ${styles.fieldGrow}`}>
                        <label className={styles.fieldLabel} htmlFor="search">Search</label>
                        {/*<input className="input" id="search" type="text" placeholder="Name or slug..."/>*/}
                        <CustomInput name={"search"} placeholder={'name or slug'} value={form.search}
                                     onChange={v => setField('search', v)}/>
                    </div>

                    <div className={styles.divider}></div>

                    <div className={styles.field}>
                        <label className={styles.fieldLabel} htmlFor="role">Роль</label>
                        <CustomSelect
                            value={form.role}
                            onChange={v => {
                                // console.log("v: ", v);
                                return setField('role', v as EnumUserRole);
                            }}
                            options={['all', ...Object.values(EnumUserRole)].map(el => ({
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

            <section className={styles.tableSection}>
                <DataTable
                    headers={['User', 'Role', 'Created', 'Resources', 'Actions']}
                    data={usersData?.items ?? []}
                    getRowKey={c => c.id}
                    renderRow={user => {
                        return (
                            <tr key={user.id}>
                                <td>
                                    <div className={styles.resCell}>
                                        <AvatarCircle avatar={user.avatar} avatarSize={"45"}/>
                                        <div>
                                            <div className={styles.title}>{user.username}</div>
                                            <div className={styles.subtitle}>{user.email}</div>
                                        </div>
                                    </div>
                                </td>
                                <td>
                                    <Badge label={user.role} variant={user.role}/>
                                </td>
                                <td className={`${styles.mono}`}>
                                    <span>{fmtDate(user.createdAt)}</span>
                                </td>
                                <td className={styles.mono}>
                                    <span>{user.modsCount}</span>
                                </td>
                                <td>
                                    <div className={styles.table_actions}>
                                        <CustomButton className={styles.btn} onClick={() => handleOpenMore(user.id)}>
                                            <MoreIcon/>
                                        </CustomButton>
                                    </div>
                                </td>
                            </tr>
                        )
                    }}

                    pagination={<div className={styles.cardTail}>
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
                    </div>}
                />

            </section>
        </main>
    );
};