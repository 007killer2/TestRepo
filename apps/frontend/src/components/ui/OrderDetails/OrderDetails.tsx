import styles from "./OrderDetails.module.scss";

type OrderDetailsProps = {
    // products: any;
    productsLength: number;
    price: any;
}

export const OrderDetails = ({productsLength, price}: OrderDetailsProps) => {


    return (
        <div className={styles.CartOrderContainer}>
            <h2 className={styles.CartOrderTitle}>Детали заказа</h2>
            <p className={styles.CartProductsCountPar}>{productsLength} позиций</p>
            <div className={styles.CartOrderPriceContainer}>
                <p className={styles.CartProductsTotalPar}>Итог</p>
                <p className={styles.CartProductsPricePar}>€{price}</p>
            </div>
            {/*<OrderForm submitForm={submitOrder} title={"Оставить заявку"} formClass={`${styles.CartOrderForm}`} buttonClass={styles.CartOrderBtn} />*/}
        </div>
    )
}