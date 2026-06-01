import * as path from "node:path";
import {promises as fsp, existsSync, mkdirSync, Dirent} from 'node:fs';
import {cloudinary} from "@backend/config/cloudinary";
import {logger} from "@backend/app";

export interface FileServiceOptions {
    useCloud?: boolean;
    uploadDir?: string;
    folderName?: string;
}

export class FileService {
    private readonly useCloud: boolean;
    private readonly publicDir: string;
    private readonly baseUploadDir: string;

    constructor(options: FileServiceOptions = {}) {
        this.useCloud = options.useCloud ?? (process.env.USE_CLOUD === 'true');
        // Абсолютный путь к public
        this.publicDir = path.join(process.cwd(), 'public');
        // Базовая папка загрузок (например, public/uploads/resources/mods)
        const uploadDir = options.uploadDir ?? path.join(this.publicDir, 'uploads');
        const folderName = options.folderName ?? 'default';
        this.baseUploadDir = path.join(uploadDir, folderName);

        if (!existsSync(this.baseUploadDir)) {
            mkdirSync(this.baseUploadDir, {recursive: true});
        }
    }

    /**
     * Универсальный метод загрузки (и для одного, и для нескольких файлов)
     */
    public async uploadFiles(
        files: Express.Multer.File[],
        title: string,
        subTitle?: string
    ): Promise<string[]> {
        if (!files.length) return [];

        const safeTitle = title.replace(/[^a-z0-9а-яё]/gi, "_").toLowerCase();
        const targetFolder = path.join(this.baseUploadDir, safeTitle);

        if (!this.useCloud) {
            await fsp.mkdir(targetFolder, {recursive: true});
        }

        const uploadPromises = files.map(async (file, i) => {
            const ext = path.extname(file.originalname);
            const fileName = `${safeTitle}_${Date.now()}${subTitle ? `_${subTitle}` : ''}_${i}${ext}`;

            return this.useCloud
                ? this.uploadToCloudinary(file, fileName)
                : this.uploadToLocal(file, targetFolder, fileName);
        });

        return Promise.all(uploadPromises);
    }

    // Алиас для загрузки одного файла, чтобы не менять код в контроллерах
    public async uploadFile(file: Express.Multer.File, title: string): Promise<string> {
        const urls = await this.uploadFiles([file], title);
        return urls[0];
    }

    private async uploadToCloudinary(file: Express.Multer.File, fileName: string): Promise<string> {
        return new Promise((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream(
                {resource_type: 'auto', public_id: path.parse(fileName).name},
                (err, res) => (err ? reject(err) : resolve(res!.secure_url))
            );
            uploadStream.end(file.buffer);
        });
    }

    private async uploadToLocal(file: Express.Multer.File, targetFolder: string, fileName: string): Promise<string> {
        const destPath = path.join(targetFolder, fileName);

        if (file.path) {
            await fsp.rename(file.path, destPath);
        } else {
            await fsp.writeFile(destPath, file.buffer);
        }

        // Вычисляем путь относительно public, чтобы в базе было /uploads/resources/...
        const relativePath = path.relative(this.publicDir, destPath);
        return '/' + relativePath.replace(/\\/g, '/');
    }

    /**
     * Удаление файлов и пустых папок
     */
    async deleteFiles(urls: string[]): Promise<void> {
        for (const url of urls) {
            try {
                if (!url || typeof url !== "string" || url.startsWith('http')) continue;

                const filePath = path.join(this.publicDir, url);

                if (existsSync(filePath)) {
                    await fsp.unlink(filePath);
                    await this.removeEmptyDirs(path.dirname(filePath));
                    void logger.info(`Deleted: ${url}`, "FileService");
                }
            } catch (err) {
                void logger.error(`Delete failed ${url}:`, "FileService", err);
            }
        }
    }

    async getFiles(dir?: string): Promise<string[]> {
        return this.useCloud
            ? this.getFilesFromCloudinary(dir)
            : this.getFilesFromLocal(dir);
    }

    private async getFilesFromLocal(dir?: string): Promise<string[]> {
        const results: string[] = [];

        const walk = async (dir: string): Promise<void> => {
            let entries: Dirent<string>[];

            try {
                entries = await fsp.readdir(dir, {withFileTypes: true});
            } catch {
                return;
            }

            for (const entry of entries) {
                const fullPath = path.join(dir, entry.name);
                if (entry.isDirectory()) {
                    await walk(fullPath);
                } else {
                    const relativePath = path.relative(this.publicDir, fullPath);
                    results.push('/' + relativePath.replace(/\\/g, '/'));
                }
            }
        };

        await walk(dir ? this.baseUploadDir + dir : this.baseUploadDir);
        return results;
    }

    private async getFilesFromCloudinary(dir?: string): Promise<string[]> {
        const results: string[] = [];
        let nextCursor: string | undefined;

        do {
            const response = await cloudinary.api.resources({
                type: 'upload',
                max_results: 500,
                ...(nextCursor && {next_cursor: nextCursor}),
            });

            for (const resource of response.resources) {
                results.push(resource.secure_url as string);
            }

            nextCursor = response.next_cursor;
        } while (nextCursor);

        return results;
    }

    private async removeEmptyDirs(dirPath: string): Promise<void> {
        // Не удаляем саму папку public или uploads
        if (dirPath === this.publicDir || !dirPath.startsWith(this.publicDir)) return;

        try {
            const files = await fsp.readdir(dirPath);
            if (files.length === 0) {
                await fsp.rmdir(dirPath);
                await this.removeEmptyDirs(path.dirname(dirPath));
            }
        } catch (e) {
            // Папка уже могла быть удалена другим процессом
        }
    }
}