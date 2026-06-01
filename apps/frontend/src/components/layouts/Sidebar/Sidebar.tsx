import styles from "./Sidebar.module.scss";
import {ReactNode, useState} from "react";
import {createPortal} from "react-dom";
import {SidebarItem} from "@frontend/types/sidebar";
import {useIsMobile} from "@frontend/utils/customHooks";
import {MoreIcon} from "@frontend/components/icons";

interface BottomSheetProps {
    isOpen: boolean;
    onClose: () => void;
    items: any[];
    renderLink: any;
}

export const MobileBottomSheet = ({ isOpen, onClose, items, renderLink }: BottomSheetProps) => {
    if (!isOpen) return null;

    return createPortal(
        <div className={styles.sheet}>
            <div className={styles.sheet__overlay} onClick={onClose} />

            <div className={styles.sheet__content}>
                <div className={styles.sheet__handle} />
                <ul className={styles.sheet__list}>
                    {items.map(item => (
                        <li key={item.id} onClick={onClose}>
                            {item.children ? (
                                <>
                                    <div className={styles.sheet__groupTitle}>{item.label}</div>
                                    {item.children.map((child: any) => (
                                        <div key={child.id} className={styles.sheet__child}>
                                            {renderLink(child, styles.sidebar__link, styles.sidebar__label)}
                                        </div>
                                    ))}
                                </>
                            ) : (
                                renderLink(item, styles.sidebar__link, styles.sidebar__label)
                            )}
                        </li>
                    ))}
                </ul>
            </div>
        </div>,
        document.body
    );
};

export const ChevronIcon = ({ className }: { className?: string }) => (
    <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
);

const SidebarGroup = ({ item, renderLink }: { item: SidebarItem; renderLink: any }) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <li className={`${styles.sidebar__group} ${isOpen ? styles.sidebar__group_open : ''}`}>
            <button
                className={styles.sidebar__link}
                onClick={() => setIsOpen(!isOpen)}
            >
                {item.icon}
                <span className={styles.sidebar__label}>{item.label}</span>
                <ChevronIcon className={styles.sidebar__chevron}/>
            </button>
            <ul className={`${styles.sidebar__submenu} ${isOpen ? styles.sidebar__group_open : ''}`}>
                <div className={styles.sidebar__submenuInner}>
                    {item.children?.map(child => (
                        <li key={child.id} className={styles.sidebar__item}>
                            {renderLink(child, styles.sidebar__link, styles.sidebar__label)}
                        </li>
                    ))}
                </div>
            </ul>
        </li>
    );
};

type SidebarProps = {
    items: SidebarItem[];
    header?: ReactNode;
    footer?: ReactNode;

    className?: string;

    renderLink?: (
        item: SidebarItem,
        className?: string,
        classNameForLabel?: string
    ) => ReactNode;
};
export const Sidebar = ({items, header, footer, className = "", renderLink}: SidebarProps) => {
    const isMobile = useIsMobile(); // Тот хук, что мы обсудили выше
    const [isSheetOpen, setIsSheetOpen] = useState(false);

    const mobilePrimary = items.filter(item => !item.children).slice(0, 3);

    const moreItems = items.filter(item => item.children || items.indexOf(item) >= 3);

    return (
        <nav className={`${styles.sidebar} ${className}`}>
            {!isMobile && header && <div className={styles.sidebar__header}>{header}</div>}

            <ul className={styles.sidebar__list}>
                {isMobile ? (
                    <>
                        {mobilePrimary.map(item => (
                            <li key={item.id} className={styles.sidebar__item}>
                                {renderLink ? renderLink(item, styles.sidebar__link, styles.sidebar__label) : (
                                    <>
                                        {item.icon}
                                        <span className={styles.sidebar__label}>{item.label}</span>
                                    </>
                                )}
                            </li>
                        ))}
                        <li className={styles.sidebar__item}>
                            <button className={styles.sidebar__link} onClick={() => setIsSheetOpen(true)}>
                                <MoreIcon />
                                <span className={styles.sidebar__label}>More</span>
                            </button>
                        </li>
                    </>
                ) : (
                    items.map(item => (
                        item.children ? (
                            <SidebarGroup key={item.id} item={item} renderLink={renderLink} />
                        ) : (
                            <li key={item.id} className={styles.sidebar__item}>
                                {renderLink ? renderLink(item, styles.sidebar__link, styles.sidebar__label) : (
                                    <>
                                        {item.icon}
                                        <span className={styles.sidebar__label}>{item.label}</span>
                                    </>
                                )}
                            </li>
                        )
                    ))
                )}
            </ul>

            {isMobile && (
                <MobileBottomSheet
                    isOpen={isSheetOpen}
                    onClose={() => setIsSheetOpen(false)}
                    items={moreItems}
                    renderLink={renderLink}
                />
            )}

            {!isMobile && footer && <div className={styles.sidebar__footer}>{footer}</div>}
        </nav>
    );
}