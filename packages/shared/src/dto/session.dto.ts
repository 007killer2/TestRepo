export const DEVICE_TYPES = [
    "Desktop",
    "Mobile",
    "Tablet",
    "Console",
    "SmartTV",
    "Embedded",
    "Unknown",
] as const;

export type DeviceType = typeof DEVICE_TYPES[number];

export const DEVICE_TYPE_MAP: Record<string, DeviceType> = {
    mobile: "Mobile",
    tablet: "Tablet",
    console: "Console",
    smarttv: "SmartTV",
    embedded: "Embedded",
};

export const OS_NAMES = [
    "Windows",
    "macOS",
    "iOS",
    "Android",
    "Linux",
    "Unknown",
] as const;

export type OsName = typeof OS_NAMES[number];

export const OSNAME_MAP: Record<string, OsName> = {
    windows: "Windows",
    macos: "macOS",
    ios: "iOS",
    android: "Android",
    linux: "Linux",
    unknown: 'Unknown'
};

export const BROWSER_NAMES = [
    "Chrome",
    "Safari",
    "Firefox",
    "Edge",
    "Opera",
    "Unknown",
] as const;

export type BrowserName = typeof BROWSER_NAMES[number];

export const BROWSER_NAME_MAP: Record<string, BrowserName> = {
    chrome: "Chrome",
    safari: "Safari",
    firefox: "Firefox",
    edge: "Edge",
    opera: "Opera",
    unknown: 'Unknown'
};

export interface ParsedUserAgent {
    device: {
        vendor?: string;
        model?: string;
        deviceType: string;
    };
    os: {
        name: string;
        version?: string;
    };

    browser: {
        name: string;
        version?: string;
    };
}
