import styles from "./Layout.module.scss";
import type {JSX, ReactNode} from "react";
import {Footer, Navbar} from "src/components/layouts";


type LayoutProps = {
    children: ReactNode;
}

export const Layout = ({children}: LayoutProps): JSX.Element => {

    return (
        <div className={styles.layout}>
            <Navbar/>
            {children}
            <Footer />
        </div>
    )
}