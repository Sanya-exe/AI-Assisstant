import mongoose from "mongoose";

declare global {
  // eslint-disable-next-line no-var
  var _mongoosePromise: Promise<typeof mongoose> | null;
}

const MONGODB_URI = process.env.MONGODB_URI as string;

if (!MONGODB_URI) {
  throw new Error("Please define MONGODB_URI in .env.local");
}

if (!global._mongoosePromise) {
  global._mongoosePromise = null;
}

export async function connectDB() {
  if (mongoose.connection.readyState >= 1) return mongoose;

  if (!global._mongoosePromise) {
    global._mongoosePromise = mongoose.connect(MONGODB_URI);
  }

  await global._mongoosePromise;
  return mongoose;
}
