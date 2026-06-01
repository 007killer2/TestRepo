import {Request, Response} from 'express';
import {catchAsync, QueryParams} from "@backend/utils/utils";
import {CurrencyRateService} from "@backend/services/currencyRate.service";
import {logger} from "@backend/app";


export class CurrencyRateController {
    // public getRates catchAsync(async(req: Request, res: Response) => {
    //    const {base, amount} = req.body;
    //
    //    if (!base || !amount) {
    //        res.status(404)
    //    }
    //     const rates = await CurrencyRateService.getRates(base, amount);
    //     res.json({ base, rates });
    // });

    //  "rates": ["EUR", "USD", "UAH"]
    public getRates = catchAsync(async(req: Request, res: Response) => {
        const {base, rates, userBase}: QueryParams = req.query;

        const currentRates = await CurrencyRateService.getActualRates(base ?? "USD", rates ?? "USD, RUB, EUR", userBase as string);

        await logger.debug(`Current`, 'CurrencyRateController/getRates', currentRates);
        if (!currentRates) {
            await logger.error(`Failed to get currency rate`, 'CurrencyRateController/getRates');
            res.status(500).json({ message: "Failed to get currency rate" });
            return;
        }

        res.json(currentRates);
    });

}