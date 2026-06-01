import styles from './SortControlPanel.module.scss';
import {CustomButton, CustomInput, CustomSelect, ModeToggle} from "@frontend/components/inputs";
import {EnumContentType, EnumEntityStatus, EnumModLoader, EnumResourceType, EnumServerCore} from "@repo/shared";
import React, {useState} from "react";
import {useResourceFilters} from "@frontend/hooks";
import {useGetAllResourcesQuery} from "@frontend/api/API";

const options = [
    { value: 'default', label: 'by default' },
    { value: 'newest', label: 'newest' },
    { value: 'price-high-low', label: 'price: high-low' },
    { value: 'price-low-high', label: 'price: low-high' },
];

const modsOptions = [
    { value: 'default', label: 'by default' },
    { value: 'appliedenergistics2', label: 'Applied Energistics 2' },
    { value: 'avaritia', label: 'Avaritia' },
    { value: 'botania', label: 'Botania' },
    { value: 'buildcraft', label: 'BuildCraft' },
    { value: 'draconicevolution', label: 'Draconic Evolution' },
    { value: 'extrautilites', label: 'Extra Utilites' },
    { value: 'enderio', label: 'Ender IO' },
    { value: 'forestry', label: 'Forestry' },
    { value: 'thaumcraft', label: 'Thaumcraft' },
    { value: 'industrialcraft2', label: 'Industrial Craft 2' },
]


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
        value: { field: 'authorsCount', order: 'asc' },
        label: 'Authors Low → High',
    },
    {
        value: { field: 'authorsCount', order: 'desc' },
        label: 'Authors High → Low',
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

type SortControlPanelProps = {
    filters: any;
    setFilter: (filters: any) => void;
    setFilters: (filters: any) => void;
    limit: number;
    setLimit: (limit: number) => void;
}
export const SortControlPanel = ({filters, setFilter, setFilters, limit, setLimit}: SortControlPanelProps) => {


    const [form, setForm] = useState({
        search:         filters.search,
        type:           filters.type,
        resourceStatus: filters.resourceStatus,
        modLoader:      filters.modLoader,
        serverCore:     filters.serverCore,
        javaVersion:    filters.javaVersion,
        orderBy:        filters.orderBy
    })

    const setField = <K extends keyof typeof form>(key: K, value: typeof form[K]) => {
        setForm(prev => {
            return { ...prev, [key]: value };
        })
    }

    const { data: resourcesData } = useGetAllResourcesQuery({
        type:           filters.type           ?? undefined,
        resourceStatus: EnumEntityStatus.PUBLISHED ?? undefined,
        javaVersion:    filters.javaVersion    ?? undefined,
        serverCore:     filters.serverCore     ?? undefined,
        modLoader:      filters.modLoader      ?? undefined,
        search:         filters.search         || undefined,
        orderBy:        filters.orderBy        ?? undefined,
        page:           filters.page,
        limit:          limit,
    })

    const handleSelectChange = (value: any) => {
        console.log(value);
    };

    const handleSelectChangeMod = (value: any) => {
        console.log(value);
    };

    const onChangePriceFrom = (e: any) => {
        console.log(e);
    }

    const onChangePriceTo = (e: any) => {
        console.log(e);
    }

    const handleApply = () => {
        setFilters({ ...form, page: 1 })
    }

    const handleReset = () => {
        const defaults = { search: '', type: EnumResourceType.MOD, resourceStatus: null,
            modLoader: null, serverCore: null, javaVersion: null, limit: 20, orderBy: 'default' }
        setForm(defaults)
        setFilters(defaults)
    }

    // const pages = resourcesData?.meta?.pages ?? 0;


    return (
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

    )
}