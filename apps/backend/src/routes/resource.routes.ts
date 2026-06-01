import {Router} from "express";
import {ResourceController} from "@backend/controllers/resource.controller";
import {authGuard} from "@backend/middleware/auth";
import {UploadFiles} from "@backend/middleware/uploadImage";
import {checkPerm} from "@backend/middleware/checkPerm";
import {ResourcePerms} from "@backend/permissions";


const router: Router = Router();
const resourceController: ResourceController = new ResourceController();

router.get('/', resourceController.getAll);
router.get('/:id', resourceController.getById);
router.post('/', authGuard,
    // new UploadFiles("contents", { useCloud: false }).uploadMultiple("images", 10),
    new UploadFiles("resources", { useCloud: false, maxSizeMb: 10 }).uploadFields([
        { name: "images", maxCount: 10 },       // корневые изображения
        { name: "descFiles", maxCount: 50 }    // изображения внутри блоков desc
    ]),
    resourceController.create);

router.patch("/:id", authGuard, ResourcePerms.canEdit,  new UploadFiles("resources", { useCloud: false, maxSizeMb: 10 }).uploadFields([
    { name: "images", maxCount: 10 },       // корневые изображения
    { name: "newImages", maxCount: 10},
    { name: "descFiles", maxCount: 50 }    // изображения внутри блоков desc
]), resourceController.update);

router.get('/stats/:userId/:type', resourceController.getStats);


router.delete('/:id', authGuard, ResourcePerms.canDelete, resourceController.delete);


export default router;