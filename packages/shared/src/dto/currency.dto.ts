
export interface CurrencyDto {
    base: string;
    rates: Record<string, number>;
    updatedAt: string;
}