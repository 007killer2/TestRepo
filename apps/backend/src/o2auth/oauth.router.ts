import { Router } from 'express';
import { oauthController } from './oauth.controller';
import {authGuard} from "@backend/middleware/auth";

const router: Router = Router();

// Публичные маршруты (вход / регистрация)
router.get('/:provider', oauthController.login);
router.get('/:provider/callback', oauthController.callback);

// Приватные маршруты (управление привязками)
router.get('/:provider/connect', authGuard, oauthController.connect);
router.delete('/:provider', authGuard, oauthController.unlink);

export { router as oauthRouter };