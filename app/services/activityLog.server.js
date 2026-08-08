import { db } from "../db/client.server";
import { activityLog } from "../db/schema.server";
import { eq, desc } from "drizzle-orm";

export async function logActivity({
  actionType,
  description,
  metadata = null,
}) {
  await db.insert(activityLog).values({
    actionType,
    description,
    metadata,
  });
}

export async function getAllActivityLogs(limit = 50) {
  return db
    .select()
    .from(activityLog)
    .orderBy(desc(activityLog.createdAt))
    .limit(limit);
}

export async function getActivityLogsForEntity(id) {
  return db
    .select()
    .from(activityLog)
    .where(eq(activityLog.id, String(id)))
    .orderBy(desc(activityLog.createdAt));
}
