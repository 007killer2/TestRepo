import {Types} from "mongoose";
import {z} from "zod";
import {FullContentSchema} from "@repo/shared";


type RawContentData = z.infer<typeof FullContentSchema>;


export type IContentEntity = RawContentData & {
    _id: Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;

    images?: string[];
}