import "dotenv/config";
import {parseTime} from "@backend/utils/utils";

if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not defined");
// if (!process.env.O2AUTH_JWT_SECRET) throw new Error("O2AUTH_JWT_SECRET is not defined");
if (!process.env.JWT_ACCESS_EXPIRES_IN) throw new Error("JWT_ACCESS_EXPIRES_IN is not defined");
if (!process.env.JWT_REFRESH_EXPIRES_IN_LONG) throw new Error("JWT_REFRESH_EXPIRES_IN_LONG is not defined");
if (!process.env.JWT_REFRESH_EXPIRES_IN_SHORT) throw new Error("JWT_REFRESH_EXPIRES_IN_SHORT is not defined");

export const JWT_SECRET = process.env.JWT_SECRET;
// export const O2AUTH_JWT_SECRET = process.env.O2AUTH_JWT_SECRET;

export const ACCESS_TOKEN_EXPIRES_IN = parseTime(process.env.JWT_ACCESS_EXPIRES_IN);  // миллисекунды
export const REFRESH_TOKEN_EXPIRES_IN_LONG = parseTime(process.env.JWT_REFRESH_EXPIRES_IN_LONG);
export const REFRESH_TOKEN_EXPIRES_IN_SHORT = parseTime(process.env.JWT_REFRESH_EXPIRES_IN_SHORT);