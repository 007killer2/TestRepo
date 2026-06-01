import styles from './DiscountBanner.module.scss';
import discountImg from '@frontend/assets/home/discount_bg.png';
import {OrderForm} from "@frontend/components/forms";

export const DiscountBanner = () => {

    // const {status} = useAppSelector(state => state.discountReducer);



    const submitForm = (data: any) => {
        const customerData = {
            name: data.name,
            phone: data.phone,
            email: data.email,
        }
        console.log(customerData);
    }


    return (
        <section className={styles.DiscountBanner}>
            <div className={styles.DiscountBannerContainer}>
                <h1 className={styles.DiscountHeader}>5% off on the first order</h1>
                <div className={styles.DiscountContent}>
                    <img src={discountImg} alt=""/>
                    <OrderForm status={"LOADING"} submitForm={submitForm} title={"Get a discount"} formClass={`${styles.DiscountForm}`} buttonClass={styles.GetDiscountBtn} />
                </div>
            </div>
        </section>
    )
}