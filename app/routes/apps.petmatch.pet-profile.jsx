import { authenticate } from "../shopify.server";
import { createProfile } from "../services/petprofile.server";
import { VALID_PET_TYPES, VALID_AGE_GROUPS, VALID_SIZES, VALID_ACTIVITY_LEVELS } from '../constants/validOptions'

export const action = async ({ request }) => {
    await authenticate.public.appProxy(request);

    if (request.method !== "POST") {
        return Response.json({ error: "Method not allowed" }, { status: 405 });
    }

    let body;
    try {
        body = await request.json();
    } catch {
        return Response.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const { petName, petType, ageGroup, size, activityLevel, customerId } = body;

    // validation
    if (!VALID_PET_TYPES.includes(petType)) {
        return Response.json({ error: `Invalid petType: ${petType}` }, { status: 400 });
    }
    if (!VALID_AGE_GROUPS.includes(ageGroup)) {
        return Response.json({ error: `Invalid ageGroup: ${ageGroup}` }, { status: 400 });
    }
    if (!VALID_SIZES.includes(size)) {
        return Response.json({ error: `Invalid size: ${size}` }, { status: 400 });
    }
    if (!VALID_ACTIVITY_LEVELS.includes(activityLevel)) {
        return Response.json({ error: `Invalid activityLevel: ${activityLevel}` }, { status: 400 });
    }

    try {
        const profile = await createProfile({
            petName: petName || null,
            petType,
            ageGroup,
            size,
            activityLevel,
            shopifyCustomerId: customerId || null,
        });

        return Response.json({ profile }, { status: 201 });
    } catch (err) {
        console.error("Failed to create pet profile:", err);
        return Response.json({ error: "Failed to save pet profile" }, { status: 500 });
    }
};