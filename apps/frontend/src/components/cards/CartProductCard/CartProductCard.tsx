import styles from './CartProductCard.module.scss';
import {Link} from "react-router-dom";
import {ContentDto} from "@repo/shared";
import {ROUTES} from "@frontend/routes/routes";

type CartProductCardProps = {
    productId: string;
    productCard: ContentDto;
}

export const CartProductCard = ({productId, productCard}: CartProductCardProps) => {

    // const incrementQuantity = (event) => {
    //     event.preventDefault();
    //     event.stopPropagation();
    //     dispatch(increaseQuantity(productInd));
    // };
    //
    // const decrementQuantity = (event) => {
    //     event.preventDefault();
    //     event.stopPropagation();
    //     dispatch(decreaseQuantity(productInd));
    // };

    const handleRemove = (id: string, event: any) => {
        event.preventDefault();
        event.stopPropagation();
        console.log("id: ", id);
    }

    // const path = buildPath(ROUTES.CONTENTS.ROOT, {productId: product?.id})

    return (
        <Link to={ROUTES.CONTENTS.DETAIL.build({contentId: productId})} className={styles.CartProductCard}>
           {/*<img className={styles.CartProductImg} src={`${BACKEND_URL}/${product.image}`} alt=""/>*/}
            <div className={styles.CartProductCardInfoContainer}>
                <div className={styles.CartProductTitleAndBtn}>
                    <h3 className={styles.CartProductTitle}>{productCard.title}</h3>
                    <button className={styles.CartProductRemoveBtn} onClick={(event) => handleRemove(productId, event)}>
                        <svg className={styles.removeBtnIcon} width="30" height="30" viewBox="0 0 24 24" fill="none"
                             xmlns="http://www.w3.org/2000/svg">
                            <path fill="currentColor" d="M18 6L6 18" stroke="currentColor" strokeWidth="2"
                                  strokeLinecap="round" strokeLinejoin="round"/>
                            <path fill="currentColor" d="M6 6L18 18" stroke="currentColor" strokeWidth="2"
                                  strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                    </button>
                </div>
                <div className={styles.QuantityAndPrice}>
                    <div className={styles.CartProductPriceContainer}>
                        {/*<h3 className={styles.CartProductDiscountPrice}>€{priceWithDiscount}</h3>*/}
                        {/*{product.discont_price && <p className={styles.CartProductPrice}>€{priceWithoutDiscount}</p>}*/}
                    </div>
                </div>
            </div>
        </Link>
    )
}