import styles from "./UniversalList.module.scss";
import {ReactNode, useMemo, useState} from "react";
import {ContentDto, EnumContentType} from "@repo/shared";
import {AvatarCircle} from "@frontend/components/ui";
import {UniversalBadge} from "@frontend/components/badges/UniversalBadge/UniversalBadge";
import {Badge} from "@frontend/components/badges";
import {useGetAllContentsQuery} from "@frontend/api/API";
import {CustomButton} from "@frontend/components/inputs";
import React from "react";

interface ContentItem {
    id: string;
    name: string;
    slug: string;
    icon: string;
    type: EnumContentType;
    version: string;
}

// const ATTACHED: ContentDto[] = [
//     { id: 'c1', title: 'Diamond Sword Strike', icon: '⚔️', type: 'feature', version: '1.20' },
//     { id: 'c2', title: 'Steel Shield Block', icon: '🛡️', type: 'item', version: '1.20' },
//     { id: 'c3', title: 'Obsidian Armor Set', icon: '🪨', type: 'item', version: '1.19' },
// ];
//
// const AVAILABLE: ContentDto[] = [
//     { id: 'c4', title: 'Fire Arrow Rain', icon: '🔥', type: 'feature', version: '1.20' },
//     { id: 'c5', title: 'Ice Crystal Block', icon: '🧊', type: 'block', version: '1.19' },
//     { id: 'c6', title: 'Magic Potion GUI', icon: '⚗️', type: 'gui', version: '1.20' },
//     { id: 'c7', title: 'Shadow Cloak Item', icon: '👘', type: 'item', version: '1.20' },
//     { id: 'c8', title: 'Thunder Strike', icon: '⚡', type: 'feature', version: '1.21' },
// ];

// const FILTERS = ['all', ...Object.values(EnumContentType)] as const;
//
// type FilterValue = typeof FILTERS[number];
//
// type UniversalListProps = {
//     value:    ContentDto[]
//     onChange: (value: ContentDto[]) => void
//
//     // Опционально — если нужно ограничить выборку
//     excludeIds?: string[]
// }
//
// export const UniversalList = ({value, onChange, excludeIds = [] }: UniversalListProps) => {
//
//     const [isOpen, setIsOpen]             = useState(false)
//     const [searchQuery, setSearchQuery]   = useState('')
//     const [activeFilter, setActiveFilter] = useState<FilterValue>('all')
//
//     const { data: contentsData } = useGetAllContentsQuery({})
//
//     const results = useMemo(() => {
//         const attachedIds = new Set(value.map(item => item.id))
//
//         return (contentsData?.items ?? []).filter(item => {
//             const notAttached = !attachedIds.has(item.id)
//             const notExcluded = !excludeIds.includes(item.id)
//             const matchSearch = !searchQuery || item.title.toLowerCase().includes(searchQuery)
//             const matchFilter = activeFilter === 'all' || item.contentType === activeFilter
//             return notAttached && notExcluded && matchSearch && matchFilter
//         })
//     }, [value, contentsData, searchQuery, activeFilter, excludeIds])
//
//     const attach = (id: string) => {
//         const item = contentsData?.items.find(entry => entry.id === id)
//         if (!item || value.some(e => e.id === id)) return
//         onChange([...value, item])
//     }
//
//     const detach = (id: string) => {
//         onChange(value.filter(e => e.id !== id))
//     }
//
//     const closePanel = () => {
//         setIsOpen(false)
//         setSearchQuery('')
//         setActiveFilter('all')
//     }
//
//     return (
//         <section className={styles.card}>
//
//             {/* ── Шапка ── */}
//             <header className={styles.head}>
//                 <div>
//                     <p className={styles.title}>Content</p>
//                     <p className={styles.meta}>{value.length} attached</p>
//                 </div>
//                 {isOpen
//                     ? <CustomButton type="button" onClick={closePanel}>− Hide</CustomButton>
//                     : <CustomButton type="button" onClick={() => setIsOpen(true)}>+ Attach content</CustomButton>
//                 }
//             </header>
//
//             {/* ── Панель поиска ── */}
//             <div className={`${styles.addPanel} ${isOpen ? styles.addPanel__open : ''}`}>
//                 <div className={styles.addPanel__search}>
//                     <input
//                         className={styles.searchInput}
//                         type="text"
//                         autoFocus
//                         placeholder="Search by name..."
//                         value={searchQuery}
//                         onChange={e => setSearchQuery(e.target.value.toLowerCase())}
//                     />
//                     <CustomButton type="button" onClick={closePanel}>Cancel</CustomButton>
//                 </div>
//
//                 <div className={styles.addPanel__filters}>
//                     {FILTERS.map(filter => (
//                         <button
//                             key={filter}
//                             type="button"
//                             className={`${styles.filterTab} ${activeFilter === filter ? styles.filterTab__active : ''}`}
//                             onClick={() => setActiveFilter(filter)}
//                         >
//                             {filter}
//                         </button>
//                     ))}
//                 </div>
//
//                 <div className={styles.results}>
//                     {results.length === 0 ? (
//                         <p className={styles.empty}>
//                             {searchQuery ? 'No content found' : 'All available content is already attached'}
//                         </p>
//                     ) : (
//                         <ul className={styles.resultList}>
//                             {results.map(item => (
//                                 <li key={item.id} className={styles.resultItem}>
//                                     <AvatarCircle avatar={item.images[0]} avatarSize="36" />
//                                     <div className={styles.info}>
//                                         <p className={styles.itemName}>{item.title}</p>
//                                     </div>
//                                     <div className={styles.itemMeta}>
//                                         <Badge label={item.contentType} variant={item.contentType} />
//                                         <CustomButton type="button" onClick={() => attach(item.id)}>
//                                             Attach
//                                         </CustomButton>
//                                     </div>
//                                 </li>
//                             ))}
//                         </ul>
//                     )}
//                 </div>
//             </div>
//
//             {/* ── Разделитель ── */}
//             <div className={styles.divider}>
//                 <span className={styles.divider__label}>Attached · {value.length}</span>
//             </div>
//
//             {/* ── Список привязанных ── */}
//             {value.length === 0 ? (
//                 <p className={styles.empty}>No content attached yet</p>
//             ) : (
//                 <ul className={styles.attachedList}>
//                     {value.map(item => (
//                         <li key={item.id} className={styles.attachedItem}>
//                             <AvatarCircle avatar={item.images[0]} avatarSize="36" />
//                             <div className={styles.info}>
//                                 <p className={styles.itemName}>{item.title}</p>
//                             </div>
//                             <div className={styles.itemMeta}>
//                                 <Badge label={item.contentType} variant={item.contentType} />
//                                 <CustomButton type="button" buttonType="danger" onClick={() => detach(item.id)}>
//                                     ×
//                                 </CustomButton>
//                             </div>
//                         </li>
//                     ))}
//                 </ul>
//             )}
//
//         </section>
//     )
// };

// Ограничение: все элементы должны иметь уникальный id
export interface BaseItem {
    id: string | number;
}

export interface UniversalListProps<T extends BaseItem> {
    // value: T[];
    // onChange: (value: T[]) => void;
    value: Array<T['id']>; // <-- Теперь это массив ID
    onChange: (value: Array<T['id']>) => void; // <-- Возвращаем массив ID

    // Массив всех доступных данных (вместо внутреннего запроса)
    availableItems: T[];
    excludeIds?: Array<T['id']>;

    // Текстовки для UI, чтобы отвязаться от слова "Content"
    title?: string;
    entityName?: string;

    // Render-пропсы для карточек (возвращают готовую разметку, например <li>...</li>)
    renderResultItem: (item: T, onAttach: () => void) => ReactNode;
    renderAttachedItem: (item: T, onDetach: () => void) => ReactNode;

    // Настройки фильтрации (опционально)
    filters?: string[]; // например: ['all', 'article', 'video']
    filterFn?: (item: T, searchQuery: string, activeFilter: string) => boolean;
}

export const UniversalList = <T extends BaseItem>({
                                                      value,
                                                      onChange,
                                                      availableItems,
                                                      excludeIds = [],
                                                      title = 'Items',
                                                      entityName = 'item',
                                                      renderResultItem,
                                                      renderAttachedItem,
                                                      filters = [],
                                                      filterFn,
                                                  }: UniversalListProps<T>) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState(filters[0] ?? 'all');

    const attachedItems = useMemo(() => {
        return value
            .map(id => availableItems.find(item => item.id === id))
            // Отсеиваем undefined на случай, если ID есть, а объекта в availableItems нет
            .filter((item): item is T => item !== undefined);
    }, [value, availableItems]);

    const results = useMemo(() => {
        const attachedIds = new Set(value);

        return availableItems.filter(item => {
            const notAttached = !attachedIds.has(item.id);
            const notExcluded = !excludeIds.includes(item.id);

            // Если передана кастомная функция фильтрации, используем её
            const matchCustom = filterFn ? filterFn(item, searchQuery, activeFilter) : true;

            return notAttached && notExcluded && matchCustom;
        });
    }, [value, availableItems, searchQuery, activeFilter, excludeIds, filterFn]);

    const attach = (item: T) => {
        if (value.includes(item.id)) return;
        onChange([...value, item.id]);
    };

    const detach = (id: T['id']) => {
        onChange(value.filter(existingId => existingId !== id));
    };

    const closePanel = () => {
        setIsOpen(false);
        setSearchQuery('');
        setActiveFilter(filters[0] ?? 'all');
    };

    console.log("value", value);

    return (
        <section className={styles.card}>
            {/* ── Шапка ── */}
            <header className={styles.head}>
                <div>
                    <p className={styles.title}>{title}</p>
                    <p className={styles.meta}>{value.length} attached</p>
                </div>
                {isOpen ? (
                    <CustomButton type="button" onClick={closePanel}>− Hide</CustomButton>
                ) : (
                    <CustomButton type="button" onClick={() => setIsOpen(true)}>
                        + Attach {entityName}
                    </CustomButton>
                )}
            </header>

            {/* ── Панель поиска ── */}
            <div className={`${styles.addPanel} ${isOpen ? styles.addPanel__open : ''}`}>
                <div className={styles.addPanel__search}>
                    <input
                        className={styles.searchInput}
                        type="text"
                        autoFocus
                        placeholder="Search by name..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value.toLowerCase())}
                    />
                    <CustomButton type="button" onClick={closePanel}>Cancel</CustomButton>
                </div>

                {filters.length > 0 && (
                    <div className={styles.addPanel__filters}>
                        {filters.map(filter => (
                            <button
                                key={filter}
                                type="button"
                                className={`${styles.filterTab} ${activeFilter === filter ? styles.filterTab__active : ''}`}
                                onClick={() => setActiveFilter(filter)}
                            >
                                {filter}
                            </button>
                        ))}
                    </div>
                )}

                <div className={styles.results}>
                    {results.length === 0 ? (
                        <p className={styles.empty}>
                            {searchQuery ? `No ${entityName}s found` : `All available ${entityName}s are already attached`}
                        </p>
                    ) : (
                        <ul className={styles.resultList}>
                            {results.map(item => (
                                <React.Fragment key={item.id}>
                                    {renderResultItem(item, () => attach(item))}
                                </React.Fragment>
                            ))}
                        </ul>
                    )}
                </div>
            </div>

            {/* ── Разделитель ── */}
            <div className={styles.divider}>
                <span className={styles.divider__label}>Attached · {value.length}</span>
            </div>

            {/* ── Список привязанных ── */}
            {value.length === 0 ? (
                <p className={styles.empty}>No {entityName}s attached yet</p>
            ) : (
                <ul className={styles.attachedList}>
                    {/* РЕНДЕРИМ МАССИВ ПОЛНЫХ ОБЪЕКТОВ, КОТОРЫЕ НАШЛИ ВЫШЕ */}
                    {attachedItems.map(item => (
                        <React.Fragment key={item.id}>
                            {renderAttachedItem(item, () => detach(item.id))}
                        </React.Fragment>
                    ))}
                </ul>
            )}
        </section>
    );
};