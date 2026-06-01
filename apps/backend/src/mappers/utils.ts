import {Types} from "mongoose";

export interface EntityDtoOptions {
    requestedFields?: string[];
    nestedFields?: Record<string, string[]>;
}
export function mapNested(obj: any, fields?: string[], nestedFields?: Record<string, string[]>): any {
    if (!obj) return null;

    if (Array.isArray(obj)) {
        return obj.map(item => mapNested(item, fields, nestedFields));
    }

    if (typeof obj !== 'object' || obj instanceof Date) {
        return obj instanceof Date ? obj.toISOString() : ensureId(obj);
    }

    const result: any = {};
    const keysToMap = fields && fields.length ? fields : Object.keys(obj);

    keysToMap.forEach(key => {
        let value = obj[key];

        if (key === '_id' || key === 'id') {
            result['id'] = ensureId(obj);
            return;
        }

        if (nestedFields && nestedFields[key] && value) {
            result[key] = mapNested(value, nestedFields[key], nestedFields);
            return;
        }

        if (Object.prototype.toString.call(value) === '[object Date]') {
            result[key] = value.toISOString();
        }
        else if (value && typeof value === 'object') {
            if (Array.isArray(value)) {
                result[key] = value.map((item: any) =>
                    (item && typeof item === 'object' && !item.type)
                        ? ensureId(item)
                        : item
                );
            } else {
                result[key] = ensureId(value);
            }
        } else {
            result[key] = value;
        }
    });

    return result;
}

export const ensureId = (target: any): string => {
    if (!target) return "";

    if (typeof target === "string") return target;

    if (typeof target === "object") {
        if (target instanceof Types.ObjectId) return target.toString();
        if (target._id) return target._id.toString();
        if (target.id) return target.id.toString();
    }

    return String(target);
}

export const ensureIsoDate = (date?: Date | string): string => {
    if (!date) return new Date().toISOString();
    return new Date(date).toISOString();
}