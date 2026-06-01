import mongoose, {Schema} from "mongoose";
import {
    EnumContentType,
    EnumDescriptionType,
    EnumDevStatus,
    EnumEntityStatus, EnumRelationType, EnumResourceType,
    EnumSourceType,
    FullContentDto
} from "@repo/shared";
import {IContentEntity} from "@backend/database/types/content.interface";
import {IRelationEntity} from "@backend/database/types/resource.interface";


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

const ContentSchema = new Schema<IContentEntity>({
    contentType: {
        type: String,
        enum: Object.values(EnumContentType),
        required: true
    },
    title: { type: String, required: true },
    desc: [DescriptionBlockSchema],
    images: [String],
    resourceId: {
        type: Schema.Types.ObjectId,
        ref: 'R',
        default: null, // Указываем null по умолчанию
        required: false // Поле не обязательно для заполнения
    },
    creatorId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        default: null, // Указываем null по умолчанию
        required: false // Поле не обязательно для заполнения
    },
    price: {
        type: Number,
        required: true
    },
    contentStatus: {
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
    relations: [RelationSchema],
}, {
    timestamps: true
});


export default mongoose.model<IContentEntity>('Content', ContentSchema);