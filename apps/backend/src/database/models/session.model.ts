import mongoose, {Schema} from "mongoose";
import {ISessionDoc, ISessionEntity} from "@backend/database/types/session.interface";


const sessionSchema = new Schema<ISessionDoc>(
    {
        sessionId: {
            type: String,
            required: true,
            unique: true,
            index: true
        },
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },
        refreshTokenHash: {
            type: String,
            required: true
        },
        expiresAt: {
            type: Date,
            required: true,
            index: true
        },
        revoked: {
            type: Boolean,
            default: false
        },
        lastUsedAt: {
            type: Date
        },
        ttlType: {
            type: String,
            enum: ["short", "long"],
            required: true,
            default: "short"
        },
        userAgent: { type: String },
        ip: { type: String }
    },
    {
        timestamps: true
    }
);

sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const SessionModel = mongoose.model<ISessionDoc>("Session", sessionSchema);