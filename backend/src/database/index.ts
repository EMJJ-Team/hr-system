import mongoose from "mongoose";

const globalForMongoose = global as unknown as {
  mongoosePromise?: Promise<typeof mongoose>;
};

const DB_NAME = process.env.MONGODB_DB_NAME ?? "hr-system";

export const connectDataBase = async () => {
  const uri = process.env.MONGODB_URL;
  if (!uri) {
    console.warn("MONGODB_URL is not set, skipping database connection");
    return;
  }
  try {
    if (!globalForMongoose.mongoosePromise) {
      // Force dbName so we never fall into MongoDB's default `test` database.
      globalForMongoose.mongoosePromise = mongoose.connect(uri, { dbName: DB_NAME });
    }
    await globalForMongoose.mongoosePromise;
    console.log(`Successfully connected to MongoDB (${DB_NAME})`);
  } catch (error) {
    globalForMongoose.mongoosePromise = undefined;
    console.error("MongoDB connection error:", error);
  }
};

export async function ensureDbConnected() {
  await connectDataBase();
  if (mongoose.connection.readyState !== 1) {
    throw new Error("Database not connected — check MONGODB_URL");
  }
}
