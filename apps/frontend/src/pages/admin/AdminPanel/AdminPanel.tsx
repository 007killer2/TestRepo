import styles from './AdminPanel.module.scss';
import {NavLink, Outlet} from "react-router-dom";
import {SidebarItem} from "@frontend/types/sidebar";
import {ROUTES} from "@frontend/routes/routes";
import {
    ContentsIcon,
    DashboardIcon,
    HomeIcon,
    ModsIcon,
    UsersIcon
} from "@frontend/components/icons/general";
import {Sidebar} from "src/components/layouts";


export const AdminPanel = () => {
    const filtredLinks = [
        {
            id: "home",
            label: "Home",
            href: ROUTES.HOME.path,
            icon: <HomeIcon />
        },
        {
            id: "dashboard",
            label: "Dashboard",
            href: ROUTES.ADMIN.DASHBOARD.path,
            icon: <DashboardIcon />
        },
        {
            id: "users",
            label: "Users",
            icon: <UsersIcon />,
            children: [
                {
                    id: "users_overview",
                    label: "Overview",
                    href: ROUTES.ADMIN.USERS.OVERVIEW.path,
                    icon: <UsersIcon />
                },
                {
                    id: "users_page",
                    label: "UsersPage",
                    href: ROUTES.ADMIN.USERS.ROOT.path,
                    icon: <UsersIcon />
                }
            ]
        },
        {
            id: "resources",
            label: "Resources",
            icon: <ModsIcon />, // Иконка для группы
            children: [
                {
                    id: "resources_overview",
                    label: "Overview",
                    href: ROUTES.ADMIN.RESOURCES.OVERVIEW.path,
                    icon: <ModsIcon />
                },
                {
                    id: "resources_page",
                    label: "Resources",
                    href: ROUTES.ADMIN.RESOURCES.ROOT.path,
                    icon: <ModsIcon />
                }
            ]
        },
        {
            id: "contents",
            label: "Contents",
            icon: <ModsIcon />, // Иконка для группы
            children: [
                {
                    id: "contents_overview",
                    label: "Overview",
                    href: ROUTES.ADMIN.CONTENTS.OVERVIEW.path,
                    icon: <ModsIcon />
                },
                {
                    id: "contents",
                    label: "Contents",
                    href: ROUTES.ADMIN.CONTENTS.ROOT.path,
                    icon: <ContentsIcon />
                },
            ]
        },
    ];

    return (
        <main className={styles.adminPanel}>
            <Sidebar header={
                <div>
                    <h2>ADT-Shop</h2>
                </div>
            } items={filtredLinks as SidebarItem[]} renderLink={(item, className, classNameForLabel) => {
                return <NavLink
                    to={item.href ?? ROUTES.NOT_FOUND.path}
                    end={true}
                    className={({ isActive }) => {
                        // console.log(item.href, isActive);
                        return `${className} ${isActive ? styles.activeLink : ""}`;
                    }}
                >
                    {item.icon}
                    <span className={classNameForLabel}>{item.label}</span>
                </NavLink>
            }}/>
            <Outlet />
        </main>
    );
};