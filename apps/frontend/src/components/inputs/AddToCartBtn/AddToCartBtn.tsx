import styles from "./AddToCartBtn.module.scss";

type AddToCartBtnProps = {
    isDisabled: boolean;
    onClick: any;
    title: string;
    product: any;
    className: string;
}
export const AddToCartBtn = ({isDisabled, onClick, title = "Добавить в корзину", product, className}: AddToCartBtnProps) => {
    
    return (
        <button disabled={isDisabled} onClick={(event) => onClick(event, product) } className={`${className} ${styles.AddToCartBtn}`}>
            {title}
        </button>
    )
}