import {Request, RequestHandler} from "express";
import multer from "multer";
import * as path from "node:path";
import * as fs from "node:fs";
import {cloudinary} from "@backend/config/cloudinary";
import {logger} from "@backend/app";

interface UploadOptions {
    useCloud?: boolean;       // грузить в облако или нет
    destFolder?: string;      // локальная папка (например "contents")
    maxSizeMb?: number;       // ограничение на размер
}

export interface MulterRequest extends Request {
    files: Express.Multer.File[]; // Type files explicitly
}

export interface MulterSingleRequest extends Request {
    file?: Express.Multer.File;
}

export interface MulterMultipleRequest extends Request {
    files?: Express.Multer.File[];
}


export interface MulterFieldsRequest<P = {}, Res = any, ReqBody = any, Query = any>
    extends Request<P, Res, ReqBody, Query> {
    files?: {
        descFiles?: Express.Multer.File[];
        newImages?: Express.Multer.File[];
        images?: Express.Multer.File[];
    };
}

export class UploadFiles {
    private options: UploadOptions;
    private readonly uploadDir: string;

    constructor(destFolder: string, options: UploadOptions = {}) {
        this.options = {
            useCloud: options.useCloud ?? (process.env.USE_CLOUD === "true"),
            destFolder, // просто строка, например "contents"
            maxSizeMb: options.maxSizeMb ?? 5,
        };

        // абсолютный путь
        // this.uploadDir = path.join(process.cwd(), "backend", "public/uploads", destFolder);
        this.uploadDir = path.resolve(__dirname, "../../public/uploads", destFolder);

        if (!fs.existsSync(this.uploadDir)) {
            fs.mkdirSync(this.uploadDir, { recursive: true });
        }

    }

    private memoryStorage = multer.memoryStorage();

    private diskStorage = multer.diskStorage({
        destination: (req, file, cb) => {
            cb(null, this.uploadDir);
        },
        filename: (req, file, cb) => {
            const ext = path.extname(file.originalname);
            const name = Date.now() + "-" + file.originalname.replace(/\s+/g, "_");
            cb(null, name);
        },
    });

    private getStorage() {
        return this.memoryStorage;
    }

    private allowedMimeTypes = [
        'image/svg+xml',
        'image/webp',
        'image/jpeg',
        'image/png',
    ];


    private fileFilter = (
        req: Request,
        file: Express.Multer.File,
        callback: multer.FileFilterCallback
    ) => {
        if (this.allowedMimeTypes.includes(file.mimetype)) {
            callback(null, true);
        } else {
            callback(
                new multer.MulterError(
                    "LIMIT_UNEXPECTED_FILE",
                    "Only JPEG, PNG, SVG, or WebP images are allowed!"
                )
            );
        }
    };

    public uploadSingle(fieldName: string): RequestHandler {
        return multer({
            storage: this.getStorage(),
            limits: { fileSize: this.options.maxSizeMb! * 1024 * 1024 },
            fileFilter: this.fileFilter,
        }).single(fieldName);
    }

    public uploadMultiple(fieldName: string, maxCount: number): RequestHandler  {
        return multer({
            storage: this.getStorage(),
            limits: { fileSize: this.options.maxSizeMb! * 1024 * 1024 },
            fileFilter: this.fileFilter,
        }).array(fieldName, maxCount);
    }

    // Несколько полей одновременно
    public uploadFields(fields: { name: string; maxCount: number }[]): RequestHandler  {
        console.log("fields: ", fields);
        return multer({
            storage: this.getStorage(),
            fileFilter: (req, file, cb) => {
                const allowed = fields.find(f => f.name === file.fieldname);
                if (!allowed) return cb(new Error(`Unexpected field: ${file.fieldname}`));
                this.fileFilter(req, file, cb);
            },
            limits: { fileSize: (this.options.maxSizeMb ?? 5) * 1024 * 1024 },
        }).fields(fields);
    }

    // Удаление из Cloudinary
    public deleteImage = async (publicId: string) => {
        if (!publicId) return null;
        try {
            const result = await cloudinary.uploader.destroy(publicId);
            return result;
        } catch (error) {
            // console.error('Error deleting image from Cloudinary:', error);
            await logger.error(`Error deleting image from Cloudinary`, "UploadImage", error);
            throw error;
        }
    };
}