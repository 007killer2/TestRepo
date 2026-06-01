import styles from "./PriceSection.module.scss";
import {type Control, useWatch} from "react-hook-form";
import {convert} from "@frontend/utils/utils";
import {useCurrency} from "@frontend/context";
import {RHFCustomInput} from "@frontend/components/inputs";

type PriceSectionProps = {
    control: Control<any>;
    currentCurrency?: string;
}


export const PriceSection = ({control, currentCurrency = 'USD'}: PriceSectionProps) => {

    // const {data, isSuccess} = useGetActualCurrencyQuery({base: "USD", rates: ["RUB", "EUR", "UAH"]});
    const {rates} = useCurrency();

    const amount = useWatch({
        control,
        name: `price`
    });


    return (
        <div className={styles.priceSection}>
            {/*{renderPriceInput()}*/}
            <div>
                <RHFCustomInput
                    name={`price`} control={control}
                    type={"number"}
                    withSpan={false}
                    placeholder={`Enter amount`}
                    min={0}
                    inputMode={"decimal"}
                    step="0.01"

                />
            </div>
           <div className={styles.ratesContainer}>
               {rates && (
                   <div>
                       <p>Актуальный курс ({currentCurrency}):</p>
                       {Object.entries(rates)
                           .filter(([k]) => k !== currentCurrency)
                           .map(([k, v]) => (
                               <p key={k}>
                                   1 {currentCurrency} = {(v / rates[currentCurrency]).toFixed(2)} {k}
                               </p>
                           ))}
                   </div>
               )}

               {amount > 0 && (
                   <div>
                       <p>Итоговая цена в других валютах:</p>
                       {Object.entries(rates)
                           .filter(([k]) => k !== currentCurrency)
                           .map(([k]) => {
                               const converted = convert(amount, currentCurrency, k, rates);
                               return (
                                   <p key={k}>
                                       {converted.toFixed(2)} {k}
                                   </p>
                               );
                           })}
                   </div>
               )}
           </div>
        </div>
    );
};