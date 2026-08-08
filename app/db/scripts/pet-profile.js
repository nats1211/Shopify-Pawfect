/* eslint-env node */
import { db } from "../client.server.ts";
import { petProfiles } from "../schema.server.ts";

async function seed() {
  const result = await db.insert(petProfiles).values({
    petName: "Max",
    petType: "dog",
    ageGroup: "senior",
    size: "medium",
    activityLevel: "low",
  });
  console.log("Seeded pet profile:", result);
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
