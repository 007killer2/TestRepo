import type {JSX} from "react";
import {UAParser} from "ua-parser-js";
import {
    DEVICE_TYPES, DeviceType, EnumCurrency,
    EnumDescriptionType,
    EnumUserLinks,
    EnumUserRole,
    ParsedUserAgent, SessionDto,
} from "@repo/shared";
import {AppDispatch} from "@frontend/store/adtStore";
import {logout} from "@frontend/store/authReducer";
import {ROUTES} from "@frontend/routes/routes";
import {
    CurseForgeIcon,
    DiscordIcon,
    GithubIcon,
    LinkedInIcon,
    ModrinthIcon, OtherIcon,
    TelegramIcon, VKIcon, WebsiteIcon, XIcon,
    YoutubeIcon
} from "@frontend/components/icons";



export const getFormattedData = (date: string): string => {
    return new Date(date).toLocaleDateString(undefined, {
        year: "numeric",
        month: "numeric",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}


export const currencySymbols: Record<EnumCurrency, string> = {
    USD: '$',
    EUR: '€',
    RUB: '₽',
    UAH: '₴',
};

export const roles = Object.values(EnumDescriptionType);
export const currency = Object.values(EnumCurrency);

export const allowedRoles = Object.values(EnumUserRole);
export const allowedLinksType = Object.values(EnumUserLinks).filter((el) => el !== EnumUserLinks.OTHER);


export const getSocialIconByType = (type: EnumUserLinks): JSX.Element => {
    switch (type) {
        case "github":
            return <GithubIcon />
        case "discord":
            return <DiscordIcon />
        case "linkedin":
            return <LinkedInIcon />
        case "telegram":
            return <TelegramIcon />
        case "youtube":
            return <YoutubeIcon />
        case "modrinth":
            return <ModrinthIcon />
        case "vk":
            return <VKIcon />
        case "x":
            return <XIcon />
        case "website":
            return <WebsiteIcon />
        case "other":
            return <OtherIcon />
        case "curseforge":
            return <CurseForgeIcon />
        default:
            return <OtherIcon />
    }
}


export const extractErrorMessage = (error: unknown): string => {
    if (error instanceof Error) {
        return error.message;
    } else if (typeof error === 'object' && error !== null && 'data' in error) {
        const data = error as { data: unknown };
        if (data.data && typeof data.data === 'object' && 'message' in data.data) {
            return (data.data as { message: string }).message;
        }
    }
    return "An unknown error occurred";
}

export const urlReg = /^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(:\d+)?(\/[^\s]*)?$/;


export function isEmpty(obj: object) {
    for (const prop in obj) {
        if (Object.prototype.hasOwnProperty.call(obj, prop)) {
            return false;
        }
    }

    return true;
}



export function getDirtyValues<T extends Record<string, any>>(
    dirtyFields: Record<string, any>,
    allValues: T
): Partial<T> {
    const dirtyValues: Partial<T> = {};

    Object.keys(dirtyFields).forEach((key) => {
        const isDirty = dirtyFields[key];

        if (isDirty === true) {
            (dirtyValues as any)[key] = allValues[key];
        } else if (typeof isDirty === "object" && allValues[key]) {
            (dirtyValues as any)[key] = getDirtyValues(isDirty, allValues[key]);
        }
    });

    return dirtyValues;
}

export const getFields = (
    base: readonly string[] = [],
    include: readonly string[] = [],
    exclude: readonly string[] = []
): string[] => {
    return Array.from(new Set([...base, ...include]))
        .filter(field => !exclude.includes(field))
        .sort();
};

export function convert(amount: number, from: string, to: string, rates: Record<string, number>): number {
    if (from === to) return amount;
    const toUSD = from === "USD" ? amount : amount / rates[from];
    return to === "USD" ? toUSD : toUSD * rates[to];
}


const capitalizeFirst = (s: string): string =>
    s ? s[0].toUpperCase() + s.slice(1) : s;

const isDeviceType = (value: string): value is DeviceType =>
    (DEVICE_TYPES as readonly string[]).includes(value);

const mapDeviceType = (raw?: string): DeviceType => {
    if (!raw) return "Desktop";

    const normalized = capitalizeFirst(raw.toLowerCase());

    return isDeviceType(normalized) ? normalized : "Unknown";
};

const mapUA = (result: UAParser.IResult): ParsedUserAgent => {
    return {
        os: {
            name: result.os.name ?? "Unknown",
            version: result.os.version
        },
        browser: {
            name: result.browser.name ?? "Unknown",
            version: result.browser.version
        },
        device: {
            deviceType: mapDeviceType(result.device.type),
            model: result.device.model ?? "Unknown",
            vendor: result.device.vendor ?? "Unknown"
        }
    }
}
export const parseSession = (dto: SessionDto): any => {
    const parsedUserAgent: ParsedUserAgent | undefined = dto.userAgent
        ? mapUA(new UAParser(dto.userAgent).getResult())
        : undefined;
    return {
        sessionId: dto.sessionId,
        expiresAt: dto.expiresAt,
        revoked: dto.revoked,
        lastUsedAt: dto.lastUsedAt,
        ip: dto.ip,
        userAgent: parsedUserAgent,
        isCurrent: dto.isCurrent
    };
};

export const handleLogout = (dispatch: AppDispatch, navigate: (path: string) => void) => {
    dispatch(logout());
    navigate(ROUTES.SIGNIN.path);
}