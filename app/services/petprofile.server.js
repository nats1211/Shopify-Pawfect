import { db } from "../db/client.server";
import { petProfiles } from "../db/schema.server.ts";
import { eq, desc, and, isNull } from "drizzle-orm";
import { logActivity } from "./activityLog.server";

export async function getAllPetProfiles() {
  return db.select().from(petProfiles).orderBy(desc(petProfiles.createdAt));
}

export async function getProfileById(id) {
  return db
    .select()
    .from(petProfiles)
    .where(eq(petProfiles.id, id))
    .limit(1)
    .then((rows) => rows[0] || null);
}

export async function createProfile({
  petName,
  petType,
  ageGroup,
  size,
  activityLevel,
  shopifyCustomerId = null,
}) {
  const result = await db.insert(petProfiles).values({
    petName,
    petType,
    ageGroup,
    size,
    activityLevel,
    shopifyCustomerId,
  });
  console.log("Insert result:", result);
  const insertId = result[0].insertId;

  await logActivity({
    actionType: "pet_profile_submitted",
    description: `New pet profile submitted: ${petName || "Unamed"}(${petType})`,
    metadata: {
      petProfileId: insertId,
      petName,
      petType,
      ageGroup,
      size,
      activityLevel,
    },
  });

  return getProfileById(insertId);
}

export async function claimPetProfile({ petProfileId, shopifyCustomerId }) {
  await db
    .update(petProfiles)
    .set({ shopifyCustomerId })
    .where(
      and(
        eq(petProfiles.id, Number(petProfileId)),
        isNull(petProfiles.shopifyCustomerId),
      ),
    );

  const profile = await getProfileById(Number(petProfileId));

  if (!profile) {
    throw new Error("Profile not found");
  }

  return profile;
}
