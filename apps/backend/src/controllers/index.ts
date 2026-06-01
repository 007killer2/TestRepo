import {UserService} from "@backend/services/user.service";
import {ContentService} from "@backend/services/content.service";
import {ResourceService} from "@backend/services/resource.service";

export const userService = new UserService();
export const resourceService = new ResourceService();
export const contentService = new ContentService();