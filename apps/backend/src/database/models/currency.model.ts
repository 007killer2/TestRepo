import mongoose, {Schema} from "mongoose";
import {Document} from "mongoose";

// interface ICurrencyDoc extends Document {
//     primaryCurrency: string;
//     currency: {
//         eur: number;
//         usd: number;
//         rub: number;
//     }
// }

export interface ICurrencyRate extends Document {
    base: string; // базовая валюта, например 'USD'
    rates: Record<string, number>; // курсы к другим валютам
    updatedAt: Date;
}

const CurrencyRateSchema = new Schema<ICurrencyRate>(
    {
        base: { type: String, required: true },
        rates: {
            type: Map,
            of: Number,
            required: true,
        },
        updatedAt: {
            type: Date,
            default: Date.now,
        },
    },
    {
        versionKey: false,
    }
);

CurrencyRateSchema.index({ base: 1 }); // Быстрый поиск по базе
// Можно добавить TTL, если хочешь автоудаление устаревших курсов
// CurrencyRateSchema.index({ updatedAt: 1 }, { expireAfterSeconds: 86400 });

export const CurrencyRateModel = mongoose.model("CurrencyRate", CurrencyRateSchema);