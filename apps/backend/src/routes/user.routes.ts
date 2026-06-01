import {Router} from "express";
import multer from "multer";
import {authGuard} from "@backend/middleware/auth";
import {UserController} from "@backend/controllers/user.controller";
import {UploadFiles} from "@backend/middleware/uploadImage";
import {UserPerms} from "@backend/permissions";

const upload = multer();
const router: Router = Router();
const userController: UserController = new UserController();
/* ───── AUTH ───── */
router.get('/me', authGuard, userController.getMe);
// userRoutes.get('/register_o2auth', upload.none(), userController.registerO2Auth);
// userRoutes.get('/google/auth', upload.none(), userController.googleAuth);
// userRoutes.get('/auth/google/callback', upload.none(), userController.googleCallback);
// userRoutes.get('/auth/google/connect', authGuard, upload.none(), userController.googleConnect);
// userRoutes.get('/github/auth', upload.none(), userController.githubAuth);
// userRoutes.get('/auth/github/callback', upload.none(), userController.githubCallback);
//http://localhost:3000/api/users/auth/google/callback
router.post('/register', upload.none(), userController.register);
router.post('/login', upload.none(), userController.login);
router.post('/logout', authGuard, userController.logout);
router.post('/logout-all', authGuard, userController.logoutAll);
router.post('/refresh-access-token', userController.refreshAccessToken);
router.get('/stats', userController.getStats);
/* ───── SESSIONS ───── */
router.get('/sessions', authGuard, userController.getAllUserSessions);

router.delete('/sessions/:sessionId', authGuard, userController.deleteUserSession);
/* ───── COLLECTIONS ───── */
// Получить всех пользователей

router.get('/', userController.getAll);
// Создать пользователя с загрузкой аватара

router.post('/', authGuard, UserPerms.canUpdate, new UploadFiles("users", { useCloud: false, maxSizeMb: 10 }).uploadSingle("avatar"), userController.create);
/* ───── USER-SCOPED ───── */
// Получить моды пользователя

router.get('/:id/mods', userController.getMods);
// Добавить/удалить мод пользователя
// userRoutes.post('/:id/mods/:modId', authGuard, userController.addMod);

// userRoutes.delete('/:id/mods/:modId', authGuard, userController.removeMod);
// Обновление отдельных свойств пользователя
router.patch('/:id/username', authGuard, userController.updateUsername);
router.patch('/:id/avatar', authGuard, userController.updateAvatar);

router.patch('/:id/role', authGuard, userController.updateRole);
// Работа со ссылками пользователя

router.patch('/:id/links', authGuard, userController.updateLink);
/* ───── LAST: PARAM ───── */
// Получить/обновить/удалить пользователя по ID
router.get('/:id', userController.getById);
router.patch('/:userId', authGuard, UserPerms.canUpdate, new UploadFiles("users", { useCloud: false, maxSizeMb: 10 }).uploadSingle("avatar"), userController.update);
router.delete('/:id', authGuard, UserPerms.canDelete, userController.delete);


export default router;