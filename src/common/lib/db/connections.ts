import mongoose from "mongoose";
import {env} from "../config/env";


try {
    await mongoose.connect(env.mongoose.uri);
    console.log('Connected to MongoDB');
} catch (err) {
    console.error('Failed to connect to MongoDB:', err);
    process.exit(1);
}
