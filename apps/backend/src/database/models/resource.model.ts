import mongoose, {Schema} from "mongoose";
import {
    EnumDescriptionType, EnumDevStatus, EnumModLoader,
    EnumRelationType,
    EnumResourceRole,
    EnumEntityStatus,
    EnumResourceType, EnumServerCore, EnumSourceType
} from "@repo/shared";
import {IRelationEntity, IResourceEntity} from "@backend/database/types/resource.interface";


const DescriptionBlockSchema = new Schema({
    type: {
        type: String,
        enum: Object.values(EnumDescriptionType),
        required: true
    },
    data: {
        type: Schema.Types.Mixed,
        required: true
    }
}, { _id: true });

const RelationSchema = new Schema<IRelationEntity>({
    sourceType: {
        type: String,
        enum: Object.values(EnumSourceType),
        default: EnumSourceType.RAW,
        required: true
    },
    relationType: {
        type: String,
        enum: Object.values(EnumRelationType),
        default: EnumRelationType.REQUIRED,
        required: true
    },
    resourceId: {
        type: String,
    },
    resourceType: {
        type: String,
        enum: Object.values(EnumResourceType),
        default: EnumResourceType.MOD,
        required: true
    },
    externalUrl: {
        type: String
    },
    name: {
        type: String,
        required: true
    },
    versionRange: {
        type: String
    },
    reason: {
        type: String
    }
}, { _id: true, timestamps: false });


const ResourceSchema = new Schema<IResourceEntity>({
    slug: {
        type: String, required: true, unique: true
    },
    name: {
        type: String, required: true
    },
    modLoader: [{
        type: String,
        enum: Object.values(EnumModLoader),
        default: EnumModLoader.FORGE
    }],
    serverCore: [{
        type: String,
        enum: Object.values(EnumServerCore),
        default: EnumServerCore.CRAFTBUKKIT
    }],
    mcVersion: [String],
    javaVersion: {
        type: Number,
        required: true
    },
    type: {
        type: String,
        enum: Object.values(EnumResourceType),
        default: EnumResourceType.MOD,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    images: [String],
    authors: [{
        user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        role: {type: String, enum: Object.values(EnumResourceRole), default: EnumResourceRole.CONTRIBUTOR }
    }],
    contents: [{ type: Schema.Types.ObjectId, ref: 'Content' }],
    shortDesc: {
        type: String
    },
    tags: [{
        type: String,
        required: true
    }],
    resourceStatus: {
        type: String,
        enum: Object.values(EnumEntityStatus),
        default: EnumEntityStatus.DRAFT,
        required: true
    },
    devStatus: {
        type: String,
        enum: Object.values(EnumDevStatus),
        default: EnumDevStatus.WIP,
        required: true
    },
    authorsCount: {
        type: Number,
        default: 0
    },
    relations: [RelationSchema],
    desc: [DescriptionBlockSchema]

}, {timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
    id: true
});

export const ResourceModel =  mongoose.model<IResourceEntity>('R', ResourceSchema);
