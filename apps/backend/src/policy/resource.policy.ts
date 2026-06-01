import {JwtPayload} from "jsonwebtoken";
import {hasResourceRole, hasUserRole} from "@backend/utils/utils";
import {EnumResourceRole, EnumUserRole, RESOURCE_USER_ROLE_PRIORITY, ResourceAuthorDto} from "@repo/shared";
import {ac} from "@faker-js/faker/dist/airline-CLphikKp";

export class ResourcePolicy {
    canCreate(user: JwtPayload) {
        return hasUserRole(user, 'author');
    }

    canEdit(user: JwtPayload, member: ResourceAuthorDto | null) {
        if (hasUserRole(user, 'admin')) return true;
        if (!member) return false;
        return hasResourceRole(member, 'coauthor');
    }

    canDelete(user: JwtPayload, member: ResourceAuthorDto | null) {
        if (hasUserRole(user, 'admin')) return true;
        if (!member) return false;
        return hasResourceRole(member, 'owner');
    }

    canAddMember(user: JwtPayload, actor: ResourceAuthorDto | null, targetRole: EnumResourceRole) {
        if (hasUserRole(user, 'admin')) return true;
        if (!actor) return false;

        return RESOURCE_USER_ROLE_PRIORITY[actor.role as EnumResourceRole] >= RESOURCE_USER_ROLE_PRIORITY[targetRole];
    }

    canTransferOwnership(user: JwtPayload, member: ResourceAuthorDto | null)  {
        if (hasUserRole(user, 'admin')) return true
        if (!member) return false
        return hasResourceRole(member, 'owner')
    }
}