import {LogEntry, LogTransport} from "@repo/shared";
import {LogFormatter, LogFormatType} from "@backend/logger/logger.formatter";
import util from 'node:util';

export class ConsoleTransport implements LogTransport {
    private formatter: LogFormatter;

    constructor(format: LogFormatType = 'compact') {
        this.formatter = new LogFormatter(format);
    }

    async log(entry: LogEntry) {
        const line = this.formatter.formatEntry(entry);
        switch (entry.level) {
            case "info":
                console.log(line);
                break;
            case "warn":
                console.warn(line);
                break;
            case "debug":
                console.debug(line);
                break;
            case "error":
                console.error(util.inspect(entry, {
                    depth: null,
                    colors: true,
                    compact: false,
                }));

                break;
            case "fatal":
                console.error(line);
                break;
            default:
                console.log(line);
                break;
        }
    }
}