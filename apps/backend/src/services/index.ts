import {UserRepository} from "@backend/repositories/user.repository";
import {ContentRepository} from "@backend/repositories/content.repository";
import {ResourceRepository} from "@backend/repositories/resource.repository";


export const userRepository = new UserRepository();
export const contentRepository = new ContentRepository();
export const resourceRepository = new ResourceRepository();