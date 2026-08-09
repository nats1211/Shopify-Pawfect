import { db } from "../db/client.server";
import { products, petProfiles, matchScores } from "../db/schema.server";
import { count, avg, sql } from "drizzle-orm";
import { getAllActivityLogs } from "./activityLog.server";

export async function getDashboardMetrics() {
  const [productCount] = await db.select({ count: count() }).from(products);

  const [petProfileCount] = await db
    .select({ count: count() })
    .from(petProfiles);

  const [matchScoreCount] = await db
    .select({ count: count() })
    .from(matchScores);

  const [matchedProfiles] = await db
    .select({
      count: sql`count(distinct ${matchScores.petProfileId})`,
    })
    .from(matchScores);

  return {
    products: Number(productCount.count),
    petProfiles: Number(petProfileCount.count),
    matchScores: Number(matchScoreCount.count),
    matchedPetProfiles: Number(matchedProfiles.count),
  };
}

export async function getMatchQualityMetrics() {
  const [avgResult] = await db
    .select({
      averageScore: avg(matchScores.score),
    })
    .from(matchScores);

  const [buckets] = await db
    .select({
      veryLow: sql`sum(case when ${matchScores.score} <= 20 then 1 else 0 end)`,
      low: sql`sum(case when ${matchScores.score} > 20 and ${matchScores.score} <= 40 then 1 else 0 end)`,
      mid: sql`sum(case when ${matchScores.score} > 40 and ${matchScores.score} <= 60 then 1 else 0 end)`,
      high: sql`sum(case when ${matchScores.score} > 60 and ${matchScores.score} <= 80 then 1 else 0 end)`,
      veryHigh: sql`sum(case when ${matchScores.score} > 80 then 1 else 0 end)`,
    })
    .from(matchScores);

  return {
    averageScore:
      avgResult.averageScore !== null
        ? Math.round(Number(avgResult.averageScore))
        : null,

    distribution: [
      {
        label: "0-20",
        value: Number(buckets.veryLow ?? 0),
      },
      {
        label: "21-40",
        value: Number(buckets.low ?? 0),
      },
      {
        label: "41-60",
        value: Number(buckets.mid ?? 0),
      },
      {
        label: "61-80",
        value: Number(buckets.high ?? 0),
      },
      {
        label: "81-100",
        value: Number(buckets.veryHigh ?? 0),
      },
    ],
  };
}

async function getShopifyProductCount(admin) {
  const response = await admin.graphql(`
    query ShopProductCount {
      productsCount {
        count
      }
    }
  `);

  const { data } = await response.json();

  return Number(data.productsCount.count);
}

export async function getDashboardData(admin) {
  const [metrics, recentActivityLogs, totalShopifyProducts, matchQuality] =
    await Promise.all([
      getDashboardMetrics(),
      getAllActivityLogs(10),
      getShopifyProductCount(admin),
      getMatchQualityMetrics(),
    ]);

  const configuredProducts = metrics.products;

  const possibleMatches = configuredProducts * metrics.petProfiles;

  return {
    metrics: {
      ...metrics,
      configuredProducts,
      totalShopifyProducts,
      possibleMatches,
    },

    matchQuality,

    recentActivityLogs,
  };
}
