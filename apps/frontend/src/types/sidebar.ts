import type {ReactNode} from "react";
import {EnumUserRole} from "@repo/shared";


export type SidebarItem = {
    id: string;
    label: string;
    href?: string;
    icon?: ReactNode;
    children?: SidebarItem[]; // Добавляем вложенность
    disabled?: boolean;
    allowedRoles?: EnumUserRole[];
};

