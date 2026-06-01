import {CurrencyRateModel} from "@backend/database/models/currency.model";


export class CurrencyRateRepository {
    static async getLatest(base: string) {
        return CurrencyRateModel.findOne({ base }).sort({ updatedAt: -1 });
    }

    static async save(base: string, rates: Record<string, number>) {
        return CurrencyRateModel.create({ base, rates, updatedAt: new Date() });
    }
}