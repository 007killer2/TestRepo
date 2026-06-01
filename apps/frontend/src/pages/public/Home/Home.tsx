import styles from './Home.module.scss';
import {Layout} from "src/components/layouts";
import {AboutBanner} from "@frontend/components/banners";
import {ModsComponent} from "@frontend/components/sections";

export const Home = () => {
    return (
        <Layout>
            <main className={styles.Home}>
                <AboutBanner/>
                <ModsComponent/>
                {/*<DiscountBanner />*/}
                {/*<SalesComponent />*/}
            </main>
        </Layout>
    )
}