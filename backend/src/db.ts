import mongoose from "mongoose";

// DB FIRST
export async function connectToDatabase(): Promise<void> {
  await mongoose.connect(process.env.MONGODB_URI!);
}
