import {Request, Response} from 'express';
import { CreateContentRequestSchema, CreateContentResponseDto, UpdateContentRequestSchema, EnumDescriptionType } from '@repo/shared'
import { ContentService } from '@backend/services/content.service';
import {AuthenticatedRequest, catchAsync, getPopulateFields, parseFieldsQuery} from "@backend/utils/utils";
import {toContentDto, toContentDtoDynamic} from "@backend/mappers";
import {logger} from "@backend/app";
import {MulterFieldsRequest} from "@backend/middleware/uploadImage";
import {FileService} from "@backend/services/file.service";


export class ContentController {
    public service = new ContentService();

    public getStats = catchAsync(async(req: Request, res: Response)=> {
        const {userId} = req.query;

        const stats = await this.service.getStats(userId as string);

        res.status(200).json(stats);
    });

    public getAll = catchAsync(async(req: Request, res: Response) => {
        const resourceId = req.query.resourceId;
        const typedResourceId = typeof resourceId === "string" && resourceId === 'null' ? null : resourceId as string;

        const creatorId = req.query.creatorId;
        const typedCreatorId = typeof creatorId === "string" && creatorId === 'null' ? null : creatorId as string;

        const data = await this.service.getAll({
            page: Number(req.query.page),
            limit: Number(req.query.limit),
            resourceId:  typedResourceId,
            creatorId: typedCreatorId,
            type: req.query.type as string,
            search: req.query.search as string,
            orderBy: req.query.orderBy as string,
            contentStatus: req.query.contentStatus as string
        });

        res.json(data);
    });

    public getAllByUser = catchAsync(async(req: Request, res: Response) => {

        const { userId } = req.params;
        const { requestedFields, nestedFields } = parseFieldsQuery(
            req.query.fields as string | string[] | undefined,
            req.query.nestedFields as string | undefined
        );

        const populateFields = getPopulateFields(nestedFields);
        const contents = await this.service.getAllByUser(userId, requestedFields, populateFields);

        const contentDtos = contents.map(content =>
            toContentDtoDynamic(content, { requestedFields, nestedFields })
        );
        res.json(contentDtos);
    });


    public getById = catchAsync(async(req: Request, res: Response) => {
        const { id } = req.params;

        const content = await this.service.getById(id);
        if (!content) {
            void logger.error(`Content with id={${id}} not found`, "ContentController/getById");
            res.status(404).json({message: `Content with id={${id}} not found`});
            return;
        }
        res.status(200).json(content);
    });


    public create = catchAsync(async (req: AuthenticatedRequest, res) => {
        const multerReq = req as MulterFieldsRequest;
        const userId = req.user.id;
        void logger.info(`multerReq`, "ContentController/create", multerReq);

        const dto = CreateContentRequestSchema.parse(multerReq.body);
  
        void logger.info('Dto', 'ContentController/crate', dto);
        
        const imagesFiles = (multerReq.files?.images ?? []) as Express.Multer.File[];
        const descFiles = (multerReq.files?.descFiles ?? []) as Express.Multer.File[];

        const newContent = await this.service.create(userId, dto, imagesFiles, descFiles);

        const contentDto = newContent;//toContentDto(newContent);

        void logger.info(`Content with title={${contentDto.title}} created successfully`, "ContentController/create", contentDto);

        const response: CreateContentResponseDto = {
            message: `Content with title={${contentDto.title}} created successfully`,
            createdContent: contentDto as any
        };

        res.status(201).json(response);
    });

    public update = catchAsync(async(req: Request, res: Response) => {
        const multerReq = req as MulterFieldsRequest;
        const {contentId} = req.params;

        const dto = UpdateContentRequestSchema.parse(multerReq.body);
        console.log("dto controller: ", dto);

        const files = multerReq.files as { descFiles?: Express.Multer.File[] };

        const updatedContent = await this.service.update(contentId, dto, files);

        res.status(200).json({
            success: true,
            message: "Content updated successfully " + contentId,
            data: updatedContent
        });
    });


    public delete = catchAsync<{id: string}>(async(req: Request<{id: string}, {}>, res: Response) => {
        const {id} = req.params;

        const deletedId = await this.service.delete(id);

        res.status(200).json({
            success: true,
            message: "Content deleted successfully",
            data: deletedId
        });
    });


    // public updateContentType = catchAsync<{id: string}, {}, UpdateContentRequestDto['contentType']>(async(req: Request<{id: string}, {}, UpdateContentRequestDto['contentType']>, res: Response) => {
    //     const {id} = req.params;
    //     const dto: UpdateContentRequestDto['contentType'] = req.body;
    //
    //     if (!id) {
    //         void logger.error(`Content ID is required`, "ContentController/updateContentType");
    //         res.status(400).json({ message: "Content ID is required" });
    //         return;
    //     }
    //
    //     if (!dto) {
    //         void logger.error(`Invalid content type data`, "ContentController/updateContentType");
    //         res.status(400).json({ message: "Invalid content type data" });
    //         return;
    //     }
    //
    //     const updatedContent = await this.service.updateContentType(id, dto);
    //
    //     if (!updatedContent) {
    //         void logger.error(`Content with id={${id}} not found`, "ContentController/updateContentType");
    //         res.status(404).json({ message: `Content with id={${id}} not found` });
    //         return;
    //     }
    //
    //     const updatedContentDto = toContentDto(updatedContent);
    //     void logger.error(`ContentType of content with id={${id}} updated successfully`, "ContentController/updateContentType", updatedContentDto);
    //     res.json({
    //         message: `ContentType of content with id={${id}} updated successfully`,
    //         updatedContent: updatedContentDto
    //     });
    // });
    //
    //
    // public updateTitle = catchAsync<{id: string}, {}, UpdateContentRequestDto['title']>(async(req: Request<{id: string}, {}, UpdateContentRequestDto['title']>, res: Response) => {
    //     const {id} = req.params;
    //     const dto: UpdateContentRequestDto['title'] = req.body;
    //
    //     if (!id) {
    //         void logger.error(`Content ID is required`, "ContentController/updateTitle");
    //         res.status(400).json({ message: "Content ID is required" });
    //         return;
    //     }
    //
    //     if (!dto) {
    //         void logger.error(`Invalid content type data`, "ContentController/updateTitle");
    //         res.status(400).json({ message: "Invalid content title data" });
    //         return;
    //     }
    //
    //     const updatedContent = await this.service.updateTitle(id, dto);
    //
    //     if (!updatedContent) {
    //         void logger.error(`Content with id={${id}} not found`, "ContentController/updateTitle");
    //         res.status(404).json({ message: `Content with id={${id}} not found` });
    //         return;
    //     }
    //
    //     const updatedContentDto = toContentDto(updatedContent);
    //     void logger.error(`Title of content with id={${id}} updated successfully`, "ContentController/updateTitle", updatedContentDto);
    //
    //     res.json({
    //         message: `Title of content with id={${id}} updated successfully`,
    //         updatedContent: updatedContentDto
    //     });
    // });
    //
    // ////////////////
    //
    // public updatePrice = catchAsync(async(req: Request<{id: string, currency: EnumCurrency}, {}, UpdateContentRequestDto['price']>, res: Response) => {
    //     const dto: UpdateContentRequestDto['price'] = req.body;
    //     const { id, currency } = req.params;
    //
    //     // console.log("Currency:", currency);
    //
    //     if (!id) {
    //         void logger.error(`Content ID is required`, "ContentController/updatePrice");
    //         res.status(400).json({ message: 'Content ID is required' });
    //         return;
    //     }
    //
    //     const updatedContent = await this.service.updatePrice(id, currency, dto );
    //
    //     if (!updatedContent) {
    //         void logger.error(`Content with id={${id}} not found or price not updated`, "ContentController/updatePrice");
    //         res.status(404).json({ message: `Content with id={${id}} not found or price not updated` });
    //         return;
    //     }
    //
    //     const updatedContentDto = toContentDto(updatedContent);
    //
    //     void logger.error(`Price of content with id={${id}} updated successfully`, "ContentController/updatePrice", updatedContentDto);
    //     res.json({
    //         message: `Price of content with id={${id}} updated successfully`,
    //         updatedContent: updatedContentDto
    //     });
    // })
    //
    // public addPrice = catchAsync(async(req: Request, res: Response) => {
    //     const dto: UpdateContentRequestDto['price'] = req.body;
    //     const { id } = req.params;
    //
    //     if (!id) {
    //         void logger.error(`Content ID is required`, "ContentController/addPrice");
    //         res.status(400).json({ message: 'Content ID is required' });
    //         return;
    //     }
    //
    //     const updatedContent = await this.service.addPrice(id, dto );
    //
    //     if (!updatedContent) {
    //         void logger.error(`Content with id={${id}} not found or price not added`, "ContentController/addPrice");
    //         res.status(404).json({ message: `Content with id={${id}} not found or price not added` });
    //         return;
    //     }
    //
    //     const updatedContentDto = toContentDto(updatedContent);
    //     void logger.error(`Price for content with id={${id}} added successfully`, "ContentController/addPrice", updatedContentDto);
    //     res.json({
    //         message: `Price for content with id={${id}} added successfully`,
    //         updatedContent: updatedContentDto
    //     });
    // })
    //
    // public deletePrice = catchAsync(async(req: Request<{id: string, currency: EnumCurrency}>, res: Response) => {
    //     const { id, currency } = req.params;
    //
    //     if (!id || !currency) {
    //         void logger.error(`Content ID and currency is required`, "ContentController/DeletePrice");
    //         res.status(400).json({ message: 'Content ID and currency is required' });
    //         return;
    //     }
    //
    //     const updatedContent = await this.service.deletePrice(id, currency );
    //
    //     if (!updatedContent) {
    //         void logger.error(`Content with id={${id}} not found or price not deleted`, "ContentController/deletePrice");
    //         res.status(404).json({ message: `Content with id={${id}} not found or price not deleted` });
    //         return;
    //     }
    //
    //     const updatedContentDto = toContentDto(updatedContent);
    //     void logger.info(`Price of content with id={${id}} deleted successfully`, "ContentController/deletePrice");
    //     res.json({
    //         message: `Price of content with id={${id}} deleted successfully`,
    //         updatedContent: updatedContentDto
    //     });
    // });
    //
    //
    // ///////////////////////////
    //
    //
    // public addDesc = catchAsync(async(req: Request, res: Response) => {
    //     const { id } = req.params;
    //     const dto: UpdateContentRequestDto['desc'] = req.body;
    //
    //     if (!id) {
    //         void logger.error(`Content ID is required`, "ContentController/addDesc");
    //         res.status(400).json({ message: 'Content ID is required' });
    //         return;
    //     }
    //
    //     if (!dto) {
    //         void logger.error(`Description data is required`, "ContentController/addDesc");
    //         res.status(400).json({ message: 'Description data is required' });
    //         return;
    //     }
    //
    //     const updatedContent = await this.service.addDescBlock(id, dto);
    //
    //     if (!updatedContent) {
    //         void logger.error(`Content with id={${id}} not found or description not deleted`, "ContentController/addDesc");
    //         res.status(404).json({ message: `Content with id={${id}} not found or description not deleted` });
    //         return;
    //     }
    //
    //     const updatedContentDto = toContentDto(updatedContent);
    //     void logger.info(`Description block for content with id={${id}} added successfully`, "ContentController/addDesc", updatedContentDto);
    //     res.json({
    //         message: `Description block for content with id={${id}} added successfully`,
    //         updatedContent: updatedContentDto
    //     });
    // });
    //
    // public updateDesc = catchAsync(async(req: Request, res: Response) => {
    //     const { id, descId } = req.params;
    //     const dto: UpdateContentRequestDto['desc'] = req.body;
    //
    //     if (!id) {
    //         void logger.error(`Content ID is required`, "ContentController/updateDesc");
    //         res.status(400).json({ message: 'Content ID is required' });
    //         return;
    //     }
    //
    //     if (!descId) {
    //         void logger.error(`Description ID is required`, "ContentController/updateDesc");
    //         res.status(400).json({ message: 'Description ID is required' });
    //         return;
    //     }
    //
    //     if (!dto) {
    //         void logger.error(`Description data is required`, "ContentController/updateDesc");
    //         res.status(400).json({ message: 'Description data is required' });
    //         return;
    //     }
    //
    //     const updatedContent = await this.service.updateDescBlock(id, descId, dto);
    //
    //     if (!updatedContent) {
    //         void logger.error(`Content with id={${id}} not found or description not updated`, "ContentController/updateDesc");
    //         res.status(404).json({ message: `Content with id={${id}} not found or description not updated` });
    //         return;
    //     }
    //
    //     const updatedContentDto = toContentDto(updatedContent);
    //     void logger.info(`Description block of content with id={${id}} updated successfully`, "ContentController/updateDesc", updatedContentDto);
    //     res.json({
    //         message: `Description block of content with id={${id}} updated successfully`,
    //         updatedContent: updatedContentDto
    //     });
    // });
    //
    // public deleteDesc = catchAsync(async(req: Request, res: Response) => {
    //     const { id, descId } = req.params;
    //
    //     if (!id) {
    //         void logger.error(`Content ID is required`, "ContentController/deleteDesc");
    //         res.status(400).json({ message: 'Content ID is required' });
    //         return;
    //     }
    //
    //     if (!descId) {
    //         void logger.error(`Description ID is required`, "ContentController/deleteDesc");
    //         res.status(400).json({ message: 'Description ID is required' });
    //         return;
    //     }
    //
    //     const updatedContent = await this.service.deleteDescBlock(id, descId);
    //
    //     if (!updatedContent) {
    //         void logger.error(`Content with id={${id}} not found or description not deleted`, "ContentController/deleteDesc");
    //         res.status(404).json({ message: `Content with id={${id}} not found or description not deleted` });
    //         return;
    //     }
    //
    //     const updatedContentDto = toContentDto(updatedContent);
    //     void logger.info(`Description block of content with id={${id}} deleted successfully`, "ContentController/deleteDesc", updatedContentDto);
    //     res.json({
    //         message: `Description block of content with id={${id}} deleted successfully`,
    //         updatedContent: updatedContentDto
    //     });
    // });
}