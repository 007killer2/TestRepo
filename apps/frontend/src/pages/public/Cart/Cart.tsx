import styles from "./Cart.module.scss";
import {useEffect} from "react";
import {ROUTES} from "@frontend/routes/routes";
import {SectionSeparator} from "@frontend/components/ui";
import {Layout} from "src/components/layouts";


export const Cart = () => {

    useEffect(() => {
        window.scrollTo(0, 0);

    }, []);

    return (
        <Layout>
            <div className={styles.Cart}>
                <SectionSeparator sectionName="Cart" path={ROUTES.CONTENTS.ROOT.path} fullSectionName="Back to contents" />
                {/*{status === STATUS.LOADING ? <Loader /> : (*/}
                {/*    <div>*/}
                {/*        {cartProducts?.length ? (*/}
                {/*            <div className={styles.CartContainer}>*/}
                {/*                <div className={styles.CartProducts}>*/}
                {/*                    {cartProducts?.length ? cartProducts?.map((product: ContentResponseDto) => (*/}
                {/*                        <CartProductCard key={product.id} productInd={product.id} productCard={product}/>*/}
                {/*                    )) : <h2>No products in cart</h2>}*/}
                {/*                </div>*/}
                {/*               /!*<OrderDetails products={cartProducts} productsLength={cartProducts?.length} price={price} />*!/*/}
                {/*            </div>*/}
                {/*        ) : (*/}
                {/*                <div>*/}
                {/*                    <h2>Похоже, Вы еще ничего не добавили в корзину.</h2>*/}
                {/*                    /!*<button className={styles.ContinueShoppingBtn} onClick={handleClick}>Продолжить покупки</button>*!/*/}
                {/*                    <CustomButton className={styles.ContinueShoppingBtn} onClick={handleClick} title={"Continue shopping"} />*/}
                {/*                </div>*/}
                {/*            )}*/}
                {/*    </div>*/}
                {/*)}*/}
            </div>
        </Layout>
    )
}