import styles from './SalesComponent.module.scss';
import {ROUTES} from "@frontend/routes/routes";
import {SectionSeparator} from "@frontend/components/ui";

export const SalesComponent = () => {


    return (
        <section className={styles.SalesComponent}>
            <SectionSeparator sectionName="[WIP] Скидки" path={ROUTES.SALES.ROOT.path} fullSectionName="Все скидки"/>
            <div className={styles.SaleProductsContainer}>
                {/*{status === STATUS.LOADING ? <Loader/> : (*/}
                {/*    randomProducts.length ? randomProducts.map((product) => (*/}
                {/*            <PublicContentCard route={"sales"} key={product.id} productData={product} addCartBtn={true}/>*/}
                {/*        )*/}
                {/*    ) : <h2 className={styles.NoProducts}>WIP</h2>*/}
                {/*)}*/}
            </div>
        </section>
    )
}