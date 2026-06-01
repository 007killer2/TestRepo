import {Router} from "express";
import {CurrencyRateController} from "@backend/controllers/currencyRate.controller";


const currencyController = new CurrencyRateController();

const currencyRateRouter: Router = Router();
currencyRateRouter.get("/", currencyController.getRates);

export default currencyRateRouter;