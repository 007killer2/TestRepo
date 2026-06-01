import * as path from "node:path";
import fs from 'fs/promises';
import {LogEntry, LogTransport} from "@repo/shared";
import {LogFormatter, LogFormatType} from "@backend/logger/logger.formatter";


export class FileTransport implements LogTransport {
    private filePath: string;
    private dir: string;
    private formatter: LogFormatter;
    constructor(baseDir = 'logs', format: LogFormatType = 'pretty') {
        const timestamp = new Date()
            .toISOString()
            .replace(/:/g, '-')
            .replace(/\..+/, '');

        this.dir = path.resolve(baseDir);
        this.filePath = path.join(this.dir, `${timestamp}.log`);
        this.formatter = new LogFormatter(format);
    }

    async log(entry: LogEntry) {
        await fs.mkdir(this.dir, { recursive: true });

        const line = this.formatter.formatEntry(entry) + '\n';
        await fs.appendFile(this.filePath, line, 'utf8');
    }
}