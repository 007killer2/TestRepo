import styles from "./CurrencySwitcher.module.scss";
import {useCurrency} from "@frontend/context";
import {CustomButton} from "@frontend/components/inputs";

type CurrencySwitcherProps = {}

export const CurrencySwitcher = ({}: CurrencySwitcherProps) => {

    const {currency, setCurrency} = useCurrency();//USD -> EUR -> RUB -> UAH -> USD
    const nextCurrencyLabel = currency === 'USD' ? 'EUR' : currency === 'EUR' ? 'RUB' : currency === 'RUB' ? "UAH" : "USD";

    const switchCurrency = () => {
        setCurrency(nextCurrencyLabel);
    }

    return (
        <CustomButton onClick={switchCurrency} buttonType={"primary"} className={styles.currencySwitcher} >

            {`${currency}`}
            {/*({appliedTheme === 'light' ? '☀' : '🌙'})*/}
        </CustomButton>
    );
};