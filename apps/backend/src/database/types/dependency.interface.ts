import {Types, Document} from "mongoose";

export interface IDependencyDoc extends Document {
    _id: Types.ObjectId;
    modId: string;
    isRequired: boolean
    reason?: string;
}