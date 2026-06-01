import mongoose, {Schema} from 'mongoose';
import {EnumDescriptionType, EnumDevStatus, EnumResourceRole, EnumEntityStatus} from "@repo/shared";
import {IModDependency, IModDoc} from "@backend/database/types/mod.interface";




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

 const DependencySchema = new Schema<IModDependency>({
     modId: { type: String, required: true },
     modName: {type: String, required: true},
     isRequired: { type: Boolean, default: false },
     reason: { type: String },
});

const ModSchema = new Schema<IModDoc>({
    modId: { type: String, required: true, unique: true },
    modName: { type: String, required: true },
    desc: [DescriptionBlockSchema],
    versions: [{
        type: String,
        required: true
    }],
    images: [String],
    dependencies: [DependencySchema],
    price: {
        type: Number,
        required: true
    },
    authors: [{
        userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        role: {type: String, enum: Object.values(EnumResourceRole), default: EnumResourceRole.CONTRIBUTOR }
    }],
    contents: [{ type: Schema.Types.ObjectId, ref: 'ModContent' }],
    modStatus: {
        type: String, enum: Object.values(EnumEntityStatus), default: EnumEntityStatus.DRAFT
    },
    devStatus: {
        type: String, enum: Object.values(EnumDevStatus), default: EnumDevStatus.WIP
    }
}, {
    timestamps: true
});

export const ModModel =  mongoose.model<IModDoc>('Mod', ModSchema);
