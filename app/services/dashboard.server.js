import { db } from "../db/client.server";
import { products, petProfiles, matchScores } from "../db/schema.server";
import { count } from "drizzle-orm";
import { getAllActivityLogs } from "./activityLog.server";

export async function getDashboardMetrics() {
  const [productCount] = await db.select({ count: count() }).from(products);
  const [petProfileCount] = await db
    .select({ count: count() })
    .from(petProfiles);
  const [matchScoreCount] = await db
    .select({ count: count() })
    .from(matchScores);

  return {
    products: productCount.count,
    petProfiles: petProfileCount.count,
    matchScores: matchScoreCount.count,
  };
}

export async function getDashboardData() {
  const [metrics, recentActivityLogs] = await Promise.all([
    getDashboardMetrics(),
    getAllActivityLogs(10),
  ]);

  return { metrics, recentActivityLogs };
}
