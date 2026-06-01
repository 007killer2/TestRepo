export interface LogEntry {
    level: 'debug' | 'info' | 'warn' | 'error' | 'fatal';
    message: string;
    context?: string;
    meta?: Record<string, any>;
    timestamp?: string;

    // Новые поля:
    userId?: string;
    action?: string;
    entity?: string;
    entityId?: string;
    ip?: string;
    ua?: string; // user-agent
}

export interface LogTransport {
    log(entry: LogEntry): Promise<void>;
}