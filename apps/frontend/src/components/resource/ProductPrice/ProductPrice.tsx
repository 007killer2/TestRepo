import React from "react";
import {currencySymbols} from "@frontend/utils/utils";
import { useCurrency } from "@frontend/context";
import {Badge} from "@frontend/components/badges";
import {isBadgeVariant} from "@frontend/components/badges/Badge/badge.config";


type ProductPriceProps = {
    price: number,
    className?: string
    title?: string
}

/**
 * Рендерит цену.
 *
 * REQUIRED: CurrencyContext
 */
export const ProductPrice = React.memo(({title, price, className }: ProductPriceProps) => {
    const { currency, convert, base } = useCurrency();

    const final = convert(price, base, currency);
    const symbol = currencySymbols[currency];

    const isFree = Number(final || 0) <= 0;
    const constructLabel = isFree ?  "Free" : `${symbol}${Number(final || 0).toFixed(2)}`;

    return (
        // <p className={className}>
        //     {title && <span>{title}: </span>}
        //     {symbol}{Number(final || 0).toFixed(2)}
        // </p>
        <Badge
            label={constructLabel}
            variant={isFree ? 'freePrice' : 'price'}
        />
    );
});