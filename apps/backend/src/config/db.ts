import mongoose, {Types} from "mongoose";
import {logger} from "@backend/app";

const MONGO_URL = process.env.MONGO_URI || 'mongodb://localhost:27017/adt_shop_dev';


async function connectToDatabase(): Promise<void> {
    try {
        void logger.info("Use: ", "Database", MONGO_URL);
        void logger.info("Connect to database...", "Database");
        await mongoose.connect(MONGO_URL);
        mongoose.set('debug', true);
        void logger.info("Connected to MongoDB", "Database");
    } catch (error) {
        void logger.error("Error connecting to MongoDB", "Database", error);
        throw error;
    }
}

export const generateId = () => {
    return new Types.ObjectId();
}

export {connectToDatabase};