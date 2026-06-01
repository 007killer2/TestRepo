import jwt from "jsonwebtoken";
import {
    ACCESS_TOKEN_EXPIRES_IN,
    JWT_SECRET,
    REFRESH_TOKEN_EXPIRES_IN_LONG,
    REFRESH_TOKEN_EXPIRES_IN_SHORT
} from "@backend/config/jwt";


export class TokensService {
    static generateAccessToken(payload: object): string  {
        return jwt.sign(payload, JWT_SECRET, { expiresIn: ACCESS_TOKEN_EXPIRES_IN / 1000 }); // секунды
    };

    static generateRefreshToken(payload: object, rememberMe: boolean = false): string {
        return jwt.sign(payload, JWT_SECRET, { expiresIn: (rememberMe ? REFRESH_TOKEN_EXPIRES_IN_LONG : REFRESH_TOKEN_EXPIRES_IN_SHORT) / 1000 }); // секунды
    };
}