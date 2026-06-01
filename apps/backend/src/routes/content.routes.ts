import {Router} from "express";
import { ContentController } from "@backend/controllers/content.controller";
import {authGuard} from "@backend/middleware/auth";
import {UploadFiles} from "@backend/middleware/uploadImage";
import {ContentPerms} from "@backend/permissions";

const router: Router = Router();
const contentController: ContentController = new ContentController();

router.get('/stats', contentController.getStats);

router.get('/', contentController.getAll);
router.get('/:id', contentController.getById);
router.get('/by-user/:userId', contentController.getAllByUser);

// contentRoutes.get('/by-user/all-contents/:userId', contentController.getAllByUserWithModName);

router.post('/', authGuard,
    // new UploadFiles("contents", { useCloud: false }).uploadMultiple("images", 10),
    new UploadFiles("contents", { useCloud: false, maxSizeMb: 10 }).uploadFields([
        { name: "images", maxCount: 10 },       // корневые изображения
        { name: "descFiles", maxCount: 50 }    // изображения внутри блоков desc
    ]),
    contentController.create);
router.patch('/:contentId', authGuard, ContentPerms.canEdit, new UploadFiles("contents", { useCloud: false, maxSizeMb: 10 }).uploadFields([
    { name: "images", maxCount: 10 },       // корневые изображения
    { name: "newImages", maxCount: 10},
    { name: "descFiles", maxCount: 50 }    // изображения внутри блоков desc
]), contentController.update)
router.delete('/:id', authGuard, ContentPerms.canDelete, contentController.delete);

export default router;