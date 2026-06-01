import {LogEntry} from "@repo/shared";
import {printObject} from "@backend/utils/utils";

export type LogFormatType = 'compact' | 'pretty' | 'json';

export class LogFormatter {
    constructor(private format: LogFormatType = 'compact') {}

    /**
     * compact — компактный
     *
     * pretty — человекочитаемый
     *
     * json — структурированный
     * @param entry
     */
    public formatEntry(entry: LogEntry): string {
        switch (this.format) {
            case 'pretty':
                return this.pretty(entry);
            case 'json':
                return this.json(entry);
            default:
                return this.compact(entry);
        }
    }

    private compact(entry: LogEntry): string {
        const time = new Date(entry.timestamp!).toLocaleTimeString('en-GB', { hour12: false });
        const level = entry.level[0].toUpperCase() + entry.level.slice(1);
        const ctx = entry.context ?? 'System';

        const meta = entry.meta ? ` | meta=${JSON.stringify(entry.meta)}` : '';
        return `[${time}] [${level}] [${ctx}]: ${entry.message}${meta}`;
    }

    private pretty(entry: LogEntry): string {
        const time = new Date(entry.timestamp!).toLocaleTimeString('en-GB', { hour12: false });
        const level = entry.level[0].toUpperCase() + entry.level.slice(1);
        const ctx = entry.context ?? 'System';

        const base = `[${time}] [${level}] [${ctx}]: ${entry.message}`;

        if (!entry.meta) return base;

        const metaFormatted = JSON.stringify(entry.meta, null, 2)
            .split('\n')
            .map((line) => '  ' + line)
            .join('\n');

        return `${base}\n${metaFormatted}`;
    }

    private json(entry: LogEntry): string {
        return printObject(entry);
    }
}