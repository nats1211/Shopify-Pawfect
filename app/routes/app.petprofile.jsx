import { useLoaderData, useNavigate } from "react-router";
import { authenticate } from "../shopify.server";
import { getAllPetProfiles } from "app/services/petprofile.server";

export const loader = async ({ request }) => {
    await authenticate.admin(request);

    const profiles = await getAllPetProfiles();

    return { profiles };
};

export default function PetProfile() {
    const { profiles } = useLoaderData();
    const navigate = useNavigate();

    const formatLabel = (value) =>
        value
            ?.replace(/_/g, " ")
            .replace(/\b\w/g, (char) => char.toUpperCase());

    return (
        <s-page heading="Pet Profiles">
            <s-section>
                {/* Summary Card */}
                <s-box
                    padding="500"
                    border="base"
                    borderRadius="300"
                    background="subdued"
                >
                    <s-stack direction="inline" align="space-between">
                        <div>
                            <s-text variant="headingMd">Quiz Submissions</s-text>
                            <s-text tone="subdued">
                                Pet profiles submitted from the storefront quiz.
                            </s-text>
                        </div>

                        <s-badge tone="success">
                            {profiles.length} {profiles.length === 1 ? "Profile" : "Profiles"}
                        </s-badge>
                    </s-stack>
                </s-box>
            </s-section>

            <s-section>
                {profiles.length === 0 ? (
                    <s-box
                        padding="800"
                        border="base"
                        borderRadius="300"
                        background="subdued"
                    >
                        <s-stack gap="300" alignment="center">
                            <s-text variant="headingMd">
                                No pet profiles yet
                            </s-text>

                            <s-text tone="subdued">
                                Once customers complete the pet matching quiz, their profiles
                                will appear here.
                            </s-text>
                        </s-stack>
                    </s-box>
                ) : (
                    <s-box border="base" borderRadius="300">
                        <s-table>
                            <s-table-header-row>
                                <s-table-header>Pet</s-table-header>
                                <s-table-header>Type</s-table-header>
                                <s-table-header>Age Group</s-table-header>
                                <s-table-header>Size</s-table-header>
                                <s-table-header>Activity</s-table-header>
                                <s-table-header>Submitted</s-table-header>
                                <s-table-header>Action</s-table-header>
                            </s-table-header-row>

                            <s-table-body>
                                {profiles.map((p) => (
                                    <s-table-row key={p.id}>
                                        <s-table-cell>
                                            <s-stack direction="inline" gap="200">
                                                <s-text fontWeight="medium">
                                                    {p.petName || "--"}
                                                </s-text>
                                            </s-stack>
                                        </s-table-cell>

                                        <s-table-cell>
                                            <s-badge>
                                                {formatLabel(p.petType)}
                                            </s-badge>
                                        </s-table-cell>

                                        <s-table-cell>
                                            <s-badge tone="info">
                                                {formatLabel(p.ageGroup)}
                                            </s-badge>
                                        </s-table-cell>

                                        <s-table-cell>
                                            <s-badge>
                                                {formatLabel(p.size)}
                                            </s-badge>
                                        </s-table-cell>

                                        <s-table-cell>
                                            <s-badge tone="success">
                                                {formatLabel(p.activityLevel)}
                                            </s-badge>
                                        </s-table-cell>

                                        <s-table-cell>
                                            {new Date(p.createdAt).toLocaleDateString()}
                                        </s-table-cell>

                                        <s-table-cell>
                                            <s-button
                                                variant="primary"
                                                onClick={() =>
                                                    navigate(`/app/pet-profile-detail?id=${p.id}`)
                                                }
                                            >
                                                View Details
                                            </s-button>
                                        </s-table-cell>
                                    </s-table-row>
                                ))}
                            </s-table-body>
                        </s-table>
                    </s-box>
                )}
            </s-section>
        </s-page>
    );
}