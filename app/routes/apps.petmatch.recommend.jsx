import { authenticate } from "../shopify.server";
import { getRecommendationsForPet } from "../services/matchScore.server";

export const loader = async ({ request }) => {
    await authenticate.public.appProxy(request);

    const url = new URL(request.url);
    const petProfileIdParam = url.searchParams.get("pmPetProfileId");
    const category = url.searchParams.get("category");
    const petProfileId = Number(petProfileIdParam);

    if (!petProfileIdParam || Number.isNaN(petProfileId)) {
        return Response.json(
            { error: `Invalid petProfileId: ${petProfileIdParam}` },
            { status: 400 }
        );
    }

    try {
        const { ranked, maxScore } = await getRecommendationsForPet(petProfileId, { category });
        return Response.json({ recommendations: ranked, maxScore });
    } catch (err) {
        if (err instanceof Response) {
            const message = await err.text().catch(() => "Not found");
            return Response.json({ error: message }, { status: err.status });
        }
        console.error("Failed to get recommendations:", err);
        return Response.json({ error: "Failed to calculate recommendations" }, { status: 500 });
    }
};