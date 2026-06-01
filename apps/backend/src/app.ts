import express, {Application} from "express";
import "dotenv/config";
import cors from "cors";
import cookieParser from 'cookie-parser';
import * as path from "node:path";
import { LoggerService } from "./services/logger.service";
import { FileTransport } from "./logger/file.transport";
import {ConsoleTransport} from "@backend/logger/console.transport";
import {connectToDatabase} from "@backend/config/db";
import {auditMiddleware} from "@backend/middleware/audit";
import userRoutes from "@backend/routes/user.routes";
import resourceRoutes from "@backend/routes/resource.routes";
import contentRoutes from "@backend/routes/content.routes";
import currencyRateRouter from "@backend/routes/currencyRate.routes";
import {errorHandler} from "@backend/utils/errorHandler";
import session from "express-session";
import {oauthRegistry} from "@backend/o2auth/oauth.registry";
import {oauthRouter} from "@backend/o2auth/oauth.router";

export const logger = new LoggerService();
export const enableDebug = process.env.ENABLE_DEBUG ?? false;
const app: Application = express();

let PORT: string | number = process.env.BACKEND_PORT || 5000;
const ENV: string = process.env.NODE_ENV || "dev";
const allowedOrigins = [
    'http://localhost:3001',
    'http://192.168.2.48:3001',
    'http://84.183.167.133:3001',
    "http://46.224.57.41:5000"
];

const startServer = async (): Promise<void> => {
    logger.addTransport(new FileTransport());
    logger.addTransport(new ConsoleTransport("json"));
    try {
        // await seedDatabase();
        // await initGoogleOAuth();
        // await initGithubOAuth();
        await oauthRegistry.initAll();
        await connectToDatabase();

        app.use(
            session({
                secret:
                    process.env.SESSION_SECRET!,

                resave: false,

                saveUninitialized: false,

                cookie: {
                    secure: false,
                    httpOnly: true,
                    sameSite: "lax",
                },
            })
        );

        if (ENV === "dev") {
            // app.use(cors({
            //     origin: (origin, callback) => {
            //         // если origin отсутствует (например, curl) — разрешаем
            //         if (!origin || allowedOrigins.includes(origin)) {
            //             callback(null, true);
            //         } else {
            //             callback(new Error(`Not allowed by CORS: ${origin}`));
            //         }
            //     },
            //     credentials: true, // Allow credentials to be sent
            // }));
            app.use(cors({
                origin: true, // Разрешить любой origin в режиме разработки
                credentials: true,
            }));
        } else {
            app.use(cors({
                origin: "http://46.224.57.41", // ваш фронт
                credentials: true,             // чтобы cookies / Authorization headers проходили
                methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
            }));
        }

        // app.use(cors({ origin: '*', credentials: true }));
        app.use(cookieParser());
        app.use(express.json({ limit: "50mb" }));
        app.use(express.urlencoded({ extended: true, limit: "50mb" }));

        app.use(auditMiddleware);
        // app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));
        app.use('/uploads', express.static(path.join(process.cwd(), 'public/uploads'))); // доступ к файлам через /uploads/...
        app.use('/public', express.static(path.join(process.cwd(), 'public'))); // доступ ко всем файлам public через /public/...
        app.use((req, _, next) => {
            console.log(req.method, req.url);
            next();
        });
        app.get('/api', (req, res) => {
            res.send('Hello World!');
        });
        app.use('/api/auth/oauth', oauthRouter);
        app.use('/api/users', userRoutes);
        app.use('/api/resources', resourceRoutes)
        app.use('/api/contents', contentRoutes);
        app.use('/api/currency', currencyRateRouter);

        app.use(errorHandler);

        console.log("test")
        if (PORT) {
            PORT = Number(PORT);
            app.listen(PORT, "0.0.0.0", () => {
                logger.info(`Server running on http://0.0.0.0:${PORT} in ${ENV} mode`, 'Express');
            });
        }
    } catch (error) {
        await logger.error("Error starting the server", 'Express', error);
    }
}

(async () => {
    await startServer();
})();