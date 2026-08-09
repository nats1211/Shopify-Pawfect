import { useLoaderData, useNavigate } from "react-router";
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
    const navigate = useNavigate();

    const formatLabel = (value) =>
        value
            ?.replaceAll("_", " ")
            .replace(/\b\w/g, (char) => char.toUpperCase());

    return (
        <s-page heading={profile.petName || `Pet Profile #${profile.id}`}>
            {/* Header */}
            <s-section>
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                    }}
                >
                    <s-button onClick={() => navigate("/app/petProfile")}>
                        ← Back to Pet Profiles
                    </s-button>

                    <s-badge tone="success">
                        Active Profile
                    </s-badge>
                </div>
            </s-section>

            {/* Main Layout */}
            <s-section>
                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: "320px 1fr",
                        gap: "24px",
                        alignItems: "start",
                    }}
                >
                    {/* Sidebar */}
                    <div>
                        <s-box
                            padding="500"
                            borderWidth="025"
                            borderRadius="300"
                            boxShadow="card"
                        >
                            <div
                                style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: "16px",
                                }}
                            >
                                <div
                                    style={{
                                        width: "72px",
                                        height: "72px",
                                        borderRadius: "50%",
                                        background: "#f3f3f3",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        fontSize: "32px",
                                    }}
                                >
                                    🐾
                                </div>

                                <s-text
                                    variant="headingLg"
                                    fontWeight="semibold"
                                >
                                    {profile.petName || "Unnamed Pet"}
                                </s-text>

                                <s-badge tone="info">
                                    {formatLabel(profile.petType)}
                                </s-badge>

                                <div>
                                    <s-text
                                        variant="bodySm"
                                        tone="subdued"
                                    >
                                        Profile ID
                                    </s-text>

                                    <div>#{profile.id}</div>
                                </div>

                                {profile.customerId && (
                                    <div>
                                        <s-text
                                            variant="bodySm"
                                            tone="subdued"
                                        >
                                            Customer ID
                                        </s-text>

                                        <div>{profile.customerId}</div>
                                    </div>
                                )}

                                <div>
                                    <s-text
                                        variant="bodySm"
                                        tone="subdued"
                                    >
                                        Submitted
                                    </s-text>

                                    <div>
                                        {new Date(
                                            profile.createdAt
                                        ).toLocaleString()}
                                    </div>
                                </div>
                            </div>
                        </s-box>
                    </div>

                    {/* Main Content */}
                    <div>
                        <s-box
                            padding="500"
                            borderWidth="025"
                            borderRadius="300"
                            boxShadow="card"
                        >
                            <s-text
                                variant="headingLg"
                                fontWeight="semibold"
                            >
                                Pet Characteristics
                            </s-text>

                            <div
                                style={{
                                    marginTop: "24px",
                                    display: "grid",
                                    gridTemplateColumns:
                                        "repeat(auto-fit, minmax(220px, 1fr))",
                                    gap: "16px",
                                }}
                            >
                                <s-box
                                    padding="400"
                                    borderWidth="025"
                                    borderRadius="200"
                                >
                                    <s-text
                                        variant="bodySm"
                                        tone="subdued"
                                    >
                                        Pet Type
                                    </s-text>

                                    <div
                                        style={{
                                            marginTop: "8px",
                                        }}
                                    >
                                        <s-badge tone="info">
                                            {formatLabel(
                                                profile.petType
                                            )}
                                        </s-badge>
                                    </div>
                                </s-box>

                                <s-box
                                    padding="400"
                                    borderWidth="025"
                                    borderRadius="200"
                                >
                                    <s-text
                                        variant="bodySm"
                                        tone="subdued"
                                    >
                                        Age Group
                                    </s-text>

                                    <div
                                        style={{
                                            marginTop: "8px",
                                        }}
                                    >
                                        <s-badge>
                                            {formatLabel(
                                                profile.ageGroup
                                            )}
                                        </s-badge>
                                    </div>
                                </s-box>

                                <s-box
                                    padding="400"
                                    borderWidth="025"
                                    borderRadius="200"
                                >
                                    <s-text
                                        variant="bodySm"
                                        tone="subdued"
                                    >
                                        Size
                                    </s-text>

                                    <div
                                        style={{
                                            marginTop: "8px",
                                        }}
                                    >
                                        <s-badge>
                                            {formatLabel(profile.size)}
                                        </s-badge>
                                    </div>
                                </s-box>

                                <s-box
                                    padding="400"
                                    borderWidth="025"
                                    borderRadius="200"
                                >
                                    <s-text
                                        variant="bodySm"
                                        tone="subdued"
                                    >
                                        Activity Level
                                    </s-text>

                                    <div
                                        style={{
                                            marginTop: "8px",
                                        }}
                                    >
                                        <s-badge tone="success">
                                            {formatLabel(
                                                profile.activityLevel
                                            )}
                                        </s-badge>
                                    </div>
                                </s-box>
                            </div>
                        </s-box>

                        <div style={{ height: "16px" }} />

                        <s-box
                            padding="500"
                            borderWidth="025"
                            borderRadius="300"
                            boxShadow="card"
                        >
                            <s-text
                                variant="headingMd"
                                fontWeight="semibold"
                            >
                                Recommendation Profile
                            </s-text>

                            <div
                                style={{
                                    marginTop: "16px",
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: "10px",
                                }}
                            >
                                <div>
                                    ✓ Matches products for{" "}
                                    <strong>
                                        {formatLabel(profile.petType)}
                                    </strong>
                                </div>

                                <div>
                                    ✓ Suitable for{" "}
                                    <strong>
                                        {formatLabel(profile.ageGroup)}
                                    </strong>
                                </div>

                                <div>
                                    ✓ Optimized for{" "}
                                    <strong>
                                        {formatLabel(profile.size)}
                                    </strong>
                                </div>

                                <div>
                                    ✓ Activity preference:{" "}
                                    <strong>
                                        {formatLabel(
                                            profile.activityLevel
                                        )}
                                    </strong>
                                </div>
                            </div>
                        </s-box>
                    </div>
                </div>
            </s-section>
        </s-page>
    );
}