import {createContext, type FC, useCallback, useContext, useEffect, useState} from "react";
import {EnumCurrency} from "@repo/shared";
import {CurrencyContextType, CurrencyProviderProps} from "@frontend/context/types";
import {useGetActualCurrencyQuery} from "@frontend/api/API";


export const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);
const STORAGE_KEY = 'app_currency';
export const CurrencyProvider: FC<CurrencyProviderProps> = ({children}) => {
    const base: EnumCurrency = EnumCurrency.USD;

    const [currency, setCurrencyState] = useState<EnumCurrency>(() => {
        // При инициализации пытаемся взять из localStorage
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved && Object.values(EnumCurrency).includes(saved as EnumCurrency)) {
            return saved as EnumCurrency;
        }
        return EnumCurrency.USD; // дефолт
    });

    const setCurrency = (newCurrency: EnumCurrency) => {
        setCurrencyState(newCurrency);
        localStorage.setItem(STORAGE_KEY, newCurrency);
    };

    const [rates, setRates] = useState<Record<string, number>>({
        USD: 1
    });

    const { data } = useGetActualCurrencyQuery({
        base: "USD", // база для хранения в БД
        rates: ["RUB", "EUR", "UAH", "USD"],

    });

    useEffect(() => {
        if (data?.rates) {
            setRates(data.rates);
        }
    }, [data]);

    const convert = useCallback((amount: number, from: string, to: string): number => {
        if (from === to) return amount;

        const baseValue = from === base ? amount : amount / rates[from];

        return to === base ? baseValue : baseValue * rates[to];
    }, [rates]);

    // Опционально: синхронизация, если localStorage изменится снаружи
    useEffect(() => {
        const handleStorage = (e: StorageEvent) => {
            if (e.key === STORAGE_KEY && e.newValue) {
                if (Object.values(EnumCurrency).includes(e.newValue as EnumCurrency)) {
                    setCurrencyState(e.newValue as EnumCurrency);
                }
            }
        };
        window.addEventListener('storage', handleStorage);
        return () => window.removeEventListener('storage', handleStorage);
    }, []);

    return (
        <CurrencyContext.Provider value={{  currency,
            setCurrency,
            base,
            rates,
            convert
        }}>
            {children}
        </CurrencyContext.Provider>
    );
}

export const useCurrency = (): CurrencyContextType => {
    const context = useContext(CurrencyContext);
    if (!context) {
        throw new Error('useCurrency must be used within a CurrencyProvider');
    }
    return context;
};