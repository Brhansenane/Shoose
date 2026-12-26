import { MongoClient, type Db } from "mongodb";

/**
 * اتصال MongoDB Atlas.
 * يعمل عند وجود MONGODB_URI في متغيرات البيئة (يضيفه تكامل Vercel تلقائياً
 * عند ربط قاعدة Atlas بالمشروع). بدونها يعمل المتجر ببيانات ذاكرة مؤقتة
 * مبذورة من المنتجات التجريبية، حتى لا يتعطل الموقع قبل إتمام الربط.
 */

const uri = process.env.MONGODB_URI || process.env.MONGODB_URL || "";
const dbName = process.env.MONGODB_DB || "shoe-wholesale-store";

export const isDatabaseConfigured = uri.length > 0;

declare global {
  var __mongoClientPromise: Promise<MongoClient> | undefined;
}

export async function getDb(): Promise<Db | null> {
  if (!uri) return null;
  if (!globalThis.__mongoClientPromise) {
    globalThis.__mongoClientPromise = new MongoClient(uri, {
      serverSelectionTimeoutMS: 8000,
    }).connect();
  }
  try {
    const client = await globalThis.__mongoClientPromise;
    return client.db(dbName);
  } catch {
    globalThis.__mongoClientPromise = undefined;
    return null;
  }
}
