import {ErrorRequestHandler, Request, Response, NextFunction} from "express";
import {MulterError} from "multer";
import mongoose from "mongoose";
import { ZodError } from 'zod';
import {logger} from "@backend/app";
import {CustomError} from "@backend/utils/customError";


export const errorHandler: ErrorRequestHandler = (err: any, _req: Request, res: Response, _next: NextFunction) => {
    // console.error('[ErrorHandler]', err);
    void logger.error(`[ErrorHandler]`, 'ErrorHandler', err);
    if (err instanceof CustomError) {
        void logger.error(err.message, 'ErrorHandler', err);
        res.status(err.status).json({message: err.message});
        return;
    }


    // Обработка ошибок Zod
    if (err instanceof ZodError) {
        // Используем err.issues, чтобы получить список ошибок
        const formattedErrors = err.issues.map(issue => ({
            path: issue.path.join('.') || '(root)',
            message: issue.message,
            code: issue.code,
            expected: (issue as any).expected, // иногда доступно
            received: (issue as any).received  // если нужно
        }));
        // void logger.error(`Validation Error`, 'ErrorHandler', JSON.stringify(formattedErrors, null, 2));
        void logger.error(
            'Validation Error',
            'ErrorHandler',
            {
                errors: formattedErrors
            }
        );
        res.status(400).json({
            message: 'Validation error',
            errors: formattedErrors
        });
        return;
    }

    if (err instanceof mongoose.Error.ValidationError) {
        const errors = Object.values(err.errors).map(e => {
            const base = {
                field: e.path,
                message: e.message,
            };

            if (
                e instanceof mongoose.Error.ValidatorError &&
                e.kind === 'enum' &&
                (e.properties as any).enumValues
            ) {
                return {
                    ...base,
                    allowedValues: (e.properties as any).enumValues
                };
            }

            return base;
        });
        void logger.error(`Validation Error`, 'ErrorHandler', errors);
        res.status(400).json({ message: 'Validation Error', errors });
        return;
    }

    if (err instanceof mongoose.Error.CastError) {
        void logger.error(`Invalid value for field: ${err.path}`, 'ErrorHandler');
        // res.status(400).json({
        //     message: `Invalid value for field: ${err.path}`
        // });
        res.status(400).json({
            message: `Invalid value for field: ${err.path}`,
            value: err.value, // 👈 Теперь ты сразу увидишь "jda16" в JSON ответе
            reason: err.reason?.message || 'Cast failed'
        });
        return;
    }

    // --- Обработка ошибок дубликатов ---
    if (err.code === 11000) {
        const field = Object.keys(err.keyPattern || err.keyValue || {})[0];
        const value = err.keyValue?.[field];

        const logMessage = `[DuplicateKey] ${field}: "${value}" already exists. Error: ${err.message}`;
        //console.warn(logMessage); // или используйте логгер, если применяете winston/pino и т.п.
        void logger.error(logMessage, 'ErrorHandler', {
            field,
            value,
            hint: `${field} "${value}" already exists`
        });
        res.status(409).json({
            message: 'Duplicate key error',
            field,
            value,
            hint: `${field} "${value}" already exists`
        });
        return;
    }

    if (err instanceof MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            void logger.error('File size exceeds the limit', 'ErrorHandler', err);
            res.status(400).json({
                message: 'File size exceeds the limit',
                error: err.message
            });
            return;
        }
        void logger.error('Multer Error', 'ErrorHandler', err);
        res.status(400).json({
            message: 'Multer Error',
            error: err.message
        });
        return;
    }

    void logger.error('Internal Server Error', 'ErrorHandler', err);
    res.status(500).json({
        message: 'Internal Server Error',
        error: err instanceof Error ? err.message : 'Unknown error'
    });
    return;
}

