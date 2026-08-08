import { db } from "../db/client.server";
import { products, petProfiles, matchScores } from "../db/schema.server";
import { eq, and, sql } from "drizzle-orm";
import { logActivity } from "./activityLog.server";

const WEIGHTS = {
  ageGroup: 2,
  size: 2,
  activityLevel: 1,
};

const MAX_SCORE = Object.values(WEIGHTS).reduce((sum, w) => sum + w, 0); // 5

function calculateMatchScore(pet, product) {
  if (pet.petType !== product.petType) return 0;

  let score = 0;
  if (pet.ageGroup === product.ageGroup) score += WEIGHTS.ageGroup;
  if (pet.size === product.size) score += WEIGHTS.size;
  if (pet.activityLevel === product.activityLevel)
    score += WEIGHTS.activityLevel;

  return score;
}

export async function getRecommendationsForPet(
  petProfileId,
  { category = null, limit = 10 } = {},
) {
  const pet = await db
    .select()
    .from(petProfiles)
    .where(eq(petProfiles.id, petProfileId))
    .limit(1)
    .then((rows) => rows[0] || null);

  if (!pet) {
    throw new Response(`Pet profile not found: ${petProfileId}`, {
      status: 404,
    });
  }

  const whereClause = category
    ? and(eq(products.petType, pet.petType), eq(products.category, category))
    : eq(products.petType, pet.petType);

  const candidates = await db.select().from(products).where(whereClause);

  const ranked = candidates
    .map((product) => ({
      ...product,
      score: calculateMatchScore(pet, product),
    }))
    .filter((p) => p.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  if (ranked.length > 0) {
    await db
      .insert(matchScores)
      .values(
        ranked.map((p) => ({
          petProfileId: pet.id,
          productId: p.id,
          score: p.score,
        })),
      )
      .onDuplicateKeyUpdate({
        set: { score: sql`values(score)`, calculatedAt: new Date() },
      });
  }

  // fire-and-forget: don't block the response on the activity log write
  logActivity({
    actionType: "match_calculated",
    description: `Calculated ${ranked.length} matches for pet profile ${petProfileId}${category ? ` (category: ${category})` : ""}`,
    metadata: {
      petProfileId,
      category,
      resultCount: ranked.length,
      topMatchIds: ranked.slice(0, 3).map((p) => p.shopifyProductId),
    },
  }).catch((err) => console.error("Failed to log activity:", err));

  return { ranked, maxScore: MAX_SCORE };
}
