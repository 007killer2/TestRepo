import {Request, Response} from "express";

import {
    CreateResourceRequestSchema,
    CreateResourceResponseDto, FullResourceSchema,
    ResourceListResponseDto,
    UpdateResourceRequestSchema
} from "@repo/shared";
import {MulterFieldsRequest} from "@backend/middleware/uploadImage";
import {AuthenticatedRequest, catchAsync} from "@backend/utils/utils";
import {ResourceService} from "@backend/services/resource.service";
import {logger} from "@backend/app";

export class ResourceController {

    public service = new ResourceService();

    public getAll = catchAsync(async(req: Request, res: Response<ResourceListResponseDto>) => {

        const data = await this.service.getAll({
            resourceStatus: req.query.resourceStatus as string,
            modLoader: req.query.modLoader as string,
            serverCore: req.query.serverCore as string,
            search: req.query.search as string,
            orderBy: req.query.orderBy as string,
            javaVersion: Number(req.query.javaVersion),
            page: Number(req.query.page),
            limit: Number(req.query.limit),
            authorId: req.query.authorId as string,
            type: req.query.type as string
        });

        res.json(data);
    });

    public getById = catchAsync(async(req: Request, res: Response) => {
        const { id } = req.params;

        const resource = await this.service.getResourceDetails(id);

        if (!resource) {
            void logger.error(`Resource with id={${id}} not found`, "Resourceontroller/getById");
            res.status(404).json({message: `Resource with id={${id}} not found`});
            return;
        }

        res.status(200).json(resource);
    });

    public getStats = catchAsync(async(req: AuthenticatedRequest, res: Response)=> {
       const {type, userId} = req.params;

       const stats = await this.service.getStats(type, userId);

       res.status(200).json(stats);
    });

    public create = catchAsync(async(req: AuthenticatedRequest, res: Response) => {
        const multerReq = req as MulterFieldsRequest;
        void logger.info(`multerReq`, "ResourceController/create", multerReq);

        const dto = CreateResourceRequestSchema.parse(multerReq.body);

        void logger.info(`Dto`, "ResourceController/create", dto);

        const imagesFiles = (multerReq.files?.images ?? []) as Express.Multer.File[];
        const descFiles = (multerReq.files?.descFiles ?? []) as Express.Multer.File[];

        const newResource = await this.service.create(dto, imagesFiles, descFiles);

        const resourceDto = newResource;

        void logger.info(`Resource with name={${dto.name}} created successfully`, "ResourceController/create", resourceDto);

        const response: CreateResourceResponseDto = {
            message: `Resource with name={${dto.name}} created successfully`,
            createdResource: resourceDto as any
        }

        res.status(201).json(response);
    });

    public getValueByPath(obj: unknown, path: (string | number)[]) {
        return path.reduce((acc: any, key) => acc?.[key], obj);
    }

    public update = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
        const multerReq = req as MulterFieldsRequest;
        const {id} = req.params;

        const resource = req.resource;

        if (!resource) {
            res.status(500).json({
                success: false,
                message: "Internal server error: Resource context missing"
            });
            return;
        }

        const dto = UpdateResourceRequestSchema.parse(multerReq.body);
        console.log("dto controller: ", dto);

        const files = multerReq.files as { descFiles?: Express.Multer.File[] };

        const updatedResource = await this.service.update(resource, dto, files);

        const parsedRes = FullResourceSchema.parse(updatedResource);
        res.status(200).json({
            success: true,
            message: "Resource updated successfully",
            data: parsedRes
        });
    });

    public delete = catchAsync(async (req: Request, res: Response) => {
       const {id} = req.params;

       const deletedId = await this.service.delete(id);

        res.status(200).json({
            success: true,
            message: "Resource deleted successfully",
            deletedResourceId: deletedId
        });
    });
}