import mongoose, {Schema} from "mongoose";
import {EnumUserLinks, EnumUserRole} from "@repo/shared";
import {IUserEntity} from "@backend/database/types/user.interface";



const UserLinkSchema = new Schema({
    type: {
        type: String,
        enum: Object.values(EnumUserLinks),
        required: true,
    },
    url: {
        type: String,
        required: true,
    }
}, { _id: false });

const OAuthSchema = new Schema({
    provider: {
        type: String,
        required: true,
        enum: ['google', 'github', 'discord']
    },
    providerId: {
        type: String,
        required: true,
    }
}, { _id: false });

const UserSchema = new Schema<IUserEntity>({
    username: { type: String, required: true, unique: true },
    // mods: [{ modId: {type: Schema.Types.ObjectId, ref: 'Mod'}, role: {type: String, enum: Object.values(EnumModRole)} }],
    links: [UserLinkSchema],
    avatar: { type: String, default: '' },
    role: {
        type: String,
        enum: Object.values(EnumUserRole),
        default: EnumUserRole.USER,
        required: true,
    },
    email: {
        type: String,
        unique: true,
        sparse: true, // Игнорировать null значения при проверке уникальности
        lowercase: true,
        trim: true,
    },
    passwordHash: {
        type: String,
        // required: true,
        select: false
    },
    bio: {
        type: String
    },
    modsCount: {
        type: Number,
        default: 0
    },
    oauth: [OAuthSchema],
}, {
    timestamps: true
});

export const UserModel = mongoose.model<IUserEntity>('User', UserSchema);