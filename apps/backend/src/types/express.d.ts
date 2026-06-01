import {EnumUserRole} from "@repo/shared";
import {IResourceEntity} from "@backend/database/types/resource.interface";

declare global {
    namespace Express {
        // Расширяем встроенный интерфейс пользователя Express
        interface User {
            id: string;
            sessionId: string;
            role: EnumUserRole;
        }

        // Расширяем интерфейс запроса
        interface Request {
            user?: User;
            resource?: IResourceEntity;
        }

        interface Session {
            session: any;
        }
    }
}