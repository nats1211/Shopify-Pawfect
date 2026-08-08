import { useLoaderData } from "react-router";
import { authenticate } from "../shopify.server";
import { getProfileById } from "../services/petprofile.server";

export const loader = async ({ request }) => {
    await authenticate.admin(request);

    const url = new URL(request.url);
    const idParam = url.searchParams.get('id')
    const id = Number(idParam)

    if (!idParam || Number.isNaN(id)) {
        throw new Response(`Invalid pet profile id: ${idParam}`, { status: 400 })
    }

    const profile = await getProfileById(id);
    if (!profile) {
        throw new Response('Pet profile not found', { status: 404 })
    }

    return { profile }
}

export default function PetProfileDetailPage() {
    const { profile } = useLoaderData();

    return (
        <s-page heading={profile.petName || `Pet Profile #${profile.id}`}>
            <s-section>
                <s-box padding="400" borderWidth="025" borderRadius="200" boxShadow="card">
                    <s-stack gap="200">
                        <s-text variant="headingMd" weight="bold">
                            {profile.petName || "Unnamed Pet"}
                        </s-text>
                        <s-text tone="subdued" size="sm">
                            Submitted {new Date(profile.createdAt).toLocaleString()}
                        </s-text>
                        {profile.customerId && (
                            <s-text tone="subdued" size="sm">
                                Customer ID: {profile.customerId}
                            </s-text>
                        )}
                    </s-stack>
                </s-box>
            </s-section>

            <s-section>
                <s-box padding="400" borderWidth="025" borderRadius="200" boxShadow="card">
                    <s-stack gap="200">
                        <s-text weight="bold">Pet Type</s-text>
                        <s-text>{profile.petType}</s-text>

                        <s-text weight="bold">Age Group</s-text>
                        <s-text>{profile.ageGroup}</s-text>

                        <s-text weight="bold">Size</s-text>
                        <s-text>{profile.size}</s-text>

                        <s-text weight="bold">Activity Level</s-text>
                        <s-text>{profile.activityLevel}</s-text>
                    </s-stack>
                </s-box>
            </s-section>
        </s-page>
    );
}