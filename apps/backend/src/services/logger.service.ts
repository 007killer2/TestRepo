import {LogEntry, LogTransport} from "@repo/shared";
import {auditContext} from "@backend/logger/audit-context";


export class LoggerService {
    private transports: LogTransport[] = [];

    addTransport(transport: LogTransport) {
        this.transports.push(transport);
    }

    async log(level: LogEntry['level'], message: string, context?: string, meta?: any) {
        const audit = auditContext.getStore() || {};

        const entry: LogEntry = {
            level,
            message,
            context,
            meta,
            timestamp: new Date().toISOString(),

            userId: audit.userId,
            ip: audit.ip,
            ua: audit.ua,

            action: meta?.action,
            entity: meta?.entity,
            entityId: meta?.entityId,
        };

        await Promise.allSettled(this.transports.map(t => t.log(entry)));
    }

    info(msg: string, context?: string, meta?: any) {
        return this.log('info', msg, context, meta);
    }

    warn(msg: string, context?: string, meta?: any) {
        return this.log('warn', msg, context, meta);
    }

    error(msg: string, context?: string, meta?: any) {
        return this.log('error', msg, context, meta);
    }

    debug(msg: string, context?: string, meta?: any) {
        return this.log('debug', msg, context, meta);
    }

    fatal(msg: string, context?: string, meta?: any) {
        return this.log('fatal', msg, context, meta);
    }
}

export class AL {
    static created(entity: string, entityId: string, data?: any) {
        return {
            action: 'created',
            entity,
            entityId,
            data,
        };
    }

    static updated(entity: string, entityId: string, diff?: any) {
        return {
            action: 'updated',
            entity,
            entityId,
            diff,
        };
    }

    static deleted(entity: string, entityId: string) {
        return {
            action: 'deleted',
            entity,
            entityId,
        };
    }
}