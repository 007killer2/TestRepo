import styles from './Navbar.module.scss';
import {type JSX, useEffect, useRef, useState} from "react";
import {NavLink} from "react-router-dom";
import logo from '@frontend/assets/adt_logo.png';
import {ROUTES} from "@frontend/routes/routes";
import {useAppSelector} from "@frontend/utils/customHooks";
import {AvatarCircle, CartComponent} from "@frontend/components/ui";
import {ContentsIcon, DashboardIcon, HomeIcon, ModsIcon} from "@frontend/components/icons";
import {EnumUserRole} from "@repo/shared";

type TLink = {
    label: string;
    path: string;
    icon?: JSX.Element;
    allowedRoles?: EnumUserRole[];
}

const linksArray: TLink[] = [
    {
        label: "Главная",
        path: ROUTES.HOME.path,
        icon: <HomeIcon  width={24} height={24}/>
    },
    {
        label: "Ресурсы",
        path: ROUTES.RESOURCES.ROOT.path,
        icon: <ModsIcon  width={24} height={24}/>
    },
    {
        label: "Весь контент",
        path: ROUTES.CONTENTS.ROOT.path,
        icon: <ContentsIcon  width={24} height={24}/>
    },
    {
        label: "Админ-панель",
        path: ROUTES.ADMIN.ROOT.path,
        icon: <DashboardIcon width={24} height={24} />,
        allowedRoles: ['admin']
    }
]

export const Navbar = () => {
    const { userData } = useAppSelector((state) => state.authReducer);
    const [isOpen, setIsOpen] = useState(false);
    const burgerRef = useRef<HTMLButtonElement | null>(null);
    const sidebarRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (window.innerWidth > 900) return;

            const target = e.target as Node;
            if (
                sidebarRef.current &&
                burgerRef.current &&
                !sidebarRef.current.contains(target) &&
                !burgerRef.current.contains(target)
            ) {
                setIsOpen(false);
            }
        };

        document.addEventListener("click", handleClickOutside);
        return () => document.removeEventListener("click", handleClickOutside);
    }, []);


    const filteredLinks = linksArray.filter((link) => {
        if (link.allowedRoles && userData) {
            return link.allowedRoles.includes(userData.role);
        }
        return true;
    })

    return (
        <header className={styles.navbar}>
            <div className={styles.nav_left}>
                <button
                    ref={burgerRef}
                    onClick={() => setIsOpen((v) => !v)}
                    className={styles.burger}
                >
                    ☰
                </button>

                <NavLink className={styles.logo} to={ROUTES.HOME.path}>
                    <img src={logo} alt="logo"/>
                    <h5>ADT-Shop</h5>
                </NavLink>

                <nav
                    ref={sidebarRef}
                    className={`${styles.nav_links} ${isOpen ? styles.open : ""}`}
                >
                    {filteredLinks.map((link, idx) => (
                        <NavLink
                            key={idx}
                            to={link.path}
                            className={({ isActive }) => (isActive ? styles.active : "")}
                        >
                            {link.icon}
                            <span className={styles.navbarLinkLabel}>{link.label}</span>
                        </NavLink>
                    ))}

                    <NavLink to={ROUTES.CART.path} >
                        <CartComponent width={"24"} height={"24"} className={`${styles.cartBtn}`}/>
                        <p>Cart</p>
                    </NavLink>
                </nav>
            </div>

            <div className={styles.nav_right}>
                {userData ? (
                    <NavLink
                        to={ROUTES.PROFILE.ROOT.build({userId: userData.id ?? ""})}
                        className={({ isActive }) => (isActive ? styles.active : "")}
                    >
                        <AvatarCircle avatar={userData.avatar} avatarSize="50" />
                    </NavLink>
                ) : (
                    <NavLink to={ROUTES.SIGNIN.path}>
                        <span>Login</span>
                    </NavLink>
                )}
            </div>
        </header>
    );
};