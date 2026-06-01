import axios from "axios";
import {CurrencyRateRepository} from "@backend/repositories/currencyRate.repository";
import {logger} from "@backend/app";

const ACCESS_KEY = process.env.EXCONVERT_API_KEY ?? "";

// export const getCurrencyUrl = () => {
//     //https://api.exconvert.com/currencies
//     //     ? access_key = YOUR_ACCESS_KEY
//     if (ACCESS_KEY != "") {
//         return `https://api.exconvert.com/currencies?access_key=${ACCESS_KEY}`
//     }
//     return "";
// }
//https://api.exconvert.com/fetchMulti?access_key=7ea0bc15-e956a9fd-53bc1cfe-cdf5949f&from=GBP&to=USD,EUR,AUD
//data:  { base: 'USD', result: { EUR: 0.8638, RUB: 80.9507 }, ms: 3 }
export interface ICurrency {
    base: string;
    rates: {
        [currencyCode: string]: number;
    };
    ms?: number;
}

interface ICurrencyRate {
    base: string;
    rates: Map<string, number>;
    updatedAt: Date;
}
export class CurrencyRateService {
    static async getActualRates(base = "USD", ratesStr: string, userBase?: string) {
       try {

           if (ACCESS_KEY === "") return null;

           // всегда берём latest по базовой валюте API (USD)
           const latest = await CurrencyRateRepository.getLatest("USD");
           const isStale =
               !latest ||
               !latest.rates ||
               Object.keys(latest.rates).length === 0 ||
               Date.now() - latest.updatedAt.getTime() > 86400000; // >24ч

           let rates: Record<string, number>;
           let updatedAt: Date;

           if (isStale) {
               const params = {
                   access_key: ACCESS_KEY,
                   from: "USD",
                   to: ratesStr,
                   amount: "1",
               };
               const res = await axios.get("http://api.exconvert.com/fetchMulti", { params });

               if (!res.data || !res.data.result || Object.keys(res.data.result).length === 0) {
                   throw new Error("API вернул пустой объект rates");
               }

               rates = res.data.result;
               updatedAt = new Date();

               // сохраняем базу API (USD)
               await CurrencyRateRepository.save("USD", rates);
           } else {
               latest.rates["USD"] = 1;
               // используем данные из БД
               // console.log("ratesStr: ", ratesStr);
               // console.log("latest: ", latest);
               void logger.info(`ratesStr: `, "CurrencyRate/getActualRates", ratesStr);
               void logger.info(`latest: `, "CurrencyRate/getActualRates", latest);
               rates = ratesStr
                   .split(",")
                   .reduce((acc, r) => {
                       if (latest.rates instanceof Map && latest.rates.has(r)) {
                           acc[r] = latest.rates.get(r)!;
                       }
                       return acc;
                   }, {} as Record<string, number>);
               updatedAt = latest.updatedAt;

               rates["USD"] = latest.rates["USD"];
           }

           // пересчёт под валюту пользователя
           if (userBase && userBase !== "USD") {
               const factor = rates[userBase];

               rates = Object.fromEntries(
                   Object.entries(rates).map(([k, v]) => [k, v / factor])
               );

               rates[userBase] = 1; // валюта к самой себе
               base = userBase;
           } else {
               base = "USD";
           }

           return { base, rates, updatedAt };
       } catch (error) {
           // console.error(error);
           void logger.error(`Unknown error`, `CurrencyRateService/getActualRates`, error);
           return null;
       }
    }


    // static toAuthorDto(t: any) {
    //     return {
    //         id: t._id?.toString() || '',
    //         base: t.base || '',
    //         rates: t.rates.map((item) => {
    //             console.log("item: ", item);
    //             return item;
    //         }) || [],
    //         // createdAt: t.createdAt?.toISOString() || new Date().toISOString(),
    //         updatedAt: t.updatedAt?.toISOString() || new Date().toISOString(),
    //     };
    // }

    // static async getRates(ratesStr: string, amount: number) {
    //     if (ratesStr === "" || amount <= 0) {
    //         return null;
    //     }
    //
    //     const t = await this.getActualRates("USD", ratesStr);
    //
    //     if (!t) {
    //         return null;
    //     }
    //     console.log("t: ", t);
    //     console.log("t: ", this.toAuthorDto(t));
    //
    // }
}