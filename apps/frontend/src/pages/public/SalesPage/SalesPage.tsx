import styles from "./SalesPage.module.scss";
import {useEffect} from "react";
import {Layout} from "src/components/layouts";

export const SalesPage = () => {


    useEffect(() => {
        window.scrollTo(0, 0);

    }, []);

    return (
        <Layout>
            <div className={styles.Sales}>
                <div>
                    <h1 className={styles.SalesHeader}>Все скидки</h1>
                    {/*<SortControlPanel setSortedBy={null} showDiscountCheckbox={false}/>*/}
                    {/*<div className={styles.SalesProductsContainer}>*/}
                    {/*    {products?.length ? products?.map((product) => (*/}
                    {/*        <PublicContentCard isDiscountPrice={true} key={product.id} productData={product} addCartBtn={true}/>*/}
                    {/*    )) : <h2 className={styles.NoProducts}>Скидочные товары отсутствуют</h2>}*/}
                    {/*</div>*/}
                </div>
            </div>
        </Layout>
    )
}